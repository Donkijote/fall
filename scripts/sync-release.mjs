// GitHub API adapter for the post-deployment release sync. No version arithmetic:
// release.json from the successful Release run is the authoritative version.
export async function publishedRun(github, context, value) {
  const run_id = Number(value);
  if (!Number.isSafeInteger(run_id) || run_id <= 0) throw new Error("Invalid Release run ID");
  const { data: run } = await github.rest.actions.getWorkflowRun({ ...context.repo, run_id });
  if (
    run.path !== ".github/workflows/build-release.yml" ||
    run.event !== "pull_request" ||
    run.conclusion !== "success"
  ) {
    throw new Error("Expected a successful Release pull-request run in this repository");
  }
  const jobs = await github.paginate(github.rest.actions.listJobsForWorkflowRun, {
    ...context.repo,
    run_id,
    filter: "latest",
    per_page: 100,
  });
  // Internal main merges also complete the workflow, with release/deploy skipped.
  return jobs.some((job) => job.name === "release" && job.conclusion === "success") ? run.id : null;
}

export function releaseFiles(packageText, changelog, version) {
  const pkg = JSON.parse(packageText);
  const current = pkg.version.split(".").map(Number);
  const released = version.split(".").map(Number);
  const difference = current.findIndex((part, index) => part !== released[index]);
  if (difference !== -1 && current[difference] > released[difference]) {
    throw new Error(`Refusing to replace newer version ${pkg.version} with ${version}`);
  }
  pkg.version = version;
  const heading = `## [${version}]`;
  const headings = changelog.split("\n").filter((line) => line.trim() === heading);
  if (headings.length > 1) throw new Error(`Duplicate changelog heading ${heading}`);
  if (!headings.length) {
    if (!/^## \[Unreleased\]\s*$/m.test(changelog)) {
      throw new Error("Missing Unreleased changelog heading");
    }
    changelog = changelog.replace(/(^## \[Unreleased\])[^\S\n]*\n\s*/m, `$1\n\n${heading}\n\n`);
  }
  return { "package.json": `${JSON.stringify(pkg, null, 2)}\n`, "CHANGELOG.md": changelog };
}

export async function syncRelease({
  github,
  context,
  core,
  metadata,
  wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
}) {
  const { owner, repo } = context.repo;
  const { version, tag, commit } = metadata;
  if (!/^\d+\.\d+\.\d+$/.test(version) || tag !== `v${version}` || !/^[a-f0-9]{40}$/.test(commit)) {
    throw new Error("Invalid published release metadata");
  }
  const { data: release } = await github.rest.repos.getReleaseByTag({ owner, repo, tag });
  if (release.draft || release.prerelease) throw new Error("Release must be published and stable");
  const { data: tagged } = await github.rest.repos.getCommit({ owner, repo, ref: tag });
  if (tagged.sha !== commit)
    throw new Error("Published release tag does not match the build source");

  const branchMain = `sync/release-${version}`;
  const branchDevelop = `sync/develop-${version}`;
  const listPR = async (head, base) => {
    const prs = await github.paginate(github.rest.pulls.list, {
      owner,
      repo,
      head: `${owner}:${head}`,
      base,
      state: "all",
      per_page: 100,
    });
    return prs.find((pr) => pr.state === "open") ?? prs.find((pr) => pr.merged_at) ?? prs[0];
  };
  const tip = async (branch) =>
    (await github.rest.git.getRef({ owner, repo, ref: `heads/${branch}` })).data.object.sha;
  const contains = async (base, head) => {
    if (base === head) return true;
    const { data } = await github.rest.repos.compareCommitsWithBasehead({
      owner,
      repo,
      basehead: `${base}...${head}`,
    });
    return data.status === "ahead" || data.status === "identical";
  };
  const file = async (path, ref) => {
    const { data } = await github.rest.repos.getContent({ owner, repo, path, ref });
    return Buffer.from(data.content, "base64").toString("utf8");
  };
  const createBranch = async (branch, sha) => {
    try {
      const existing = await tip(branch);
      if (existing !== sha)
        throw new Error(`Existing ${branch} has changed; inspect it before retrying`);
    } catch (error) {
      if (error.status !== 404) throw error;
      await github.rest.git.createRef({ owner, repo, ref: `refs/heads/${branch}`, sha });
    }
  };
  const { data: creator } = await github.rest.users.getAuthenticated();
  const ensurePR = async (existing, branch, base) => {
    if (existing?.merged_at) return existing;
    const params = {
      owner,
      repo,
      title: `Sync Release ${version} into ${base}`,
      body: `Sync the published release into **${base}**.\n\nVersion: \`${version}\`\nRelease: ${release.html_url}\n\nUse a merge commit to preserve release ancestry. No new release or development-version bump.`,
    };
    let pr;
    if (existing) {
      ({ data: pr } = await github.rest.pulls.update({
        ...params,
        pull_number: existing.number,
        state: "open",
      }));
    } else {
      ({ data: pr } = await github.rest.pulls.create({ ...params, head: branch, base }));
    }
    await github.rest.issues.setLabels({
      owner,
      repo,
      issue_number: pr.number,
      labels: ["kind/internal"],
    });
    await github.rest.issues.addAssignees({
      owner,
      repo,
      issue_number: pr.number,
      assignees: [creator.login],
    });
    return pr;
  };
  let mainPR = await listPR(branchMain, "main");
  let developPR = await listPR(branchDevelop, "develop");
  const report = async (state) => {
    core.setOutput("version", version);
    core.setOutput("pr_main", mainPR?.number ?? "");
    core.setOutput("pr_develop", developPR?.number ?? "");
    core.setOutput("state", state);
    await core.summary
      .addHeading(`Release ${version} sync`)
      .addTable([
        [
          { data: "Destination", header: true },
          { data: "PR", header: true },
        ],
        ["main", mainPR?.html_url ?? "Already current (no PR needed)"],
        ["develop", developPR?.html_url ?? "Already current (no PR needed)"],
      ])
      .addRaw(`\n${state}\n`)
      .write();
  };
  if (developPR?.merged_at && (await contains(developPR.merge_commit_sha, await tip("develop")))) {
    await report("Already synced");
    return;
  }

  let mainTip = await tip("main");
  if (!(await contains(commit, mainTip))) throw new Error("Release source is not in main");
  const original = {
    "package.json": await file("package.json", mainTip),
    "CHANGELOG.md": await file("CHANGELOG.md", mainTip),
  };
  const updated = releaseFiles(original["package.json"], original["CHANGELOG.md"], version);
  const additions = Object.entries(updated)
    .filter(([path, text]) => text !== original[path])
    .map(([path, text]) => ({ path, contents: Buffer.from(text).toString("base64") }));
  if (additions.length) {
    if (mainPR?.merged_at) throw new Error("Merged main sync no longer contains release files");
    if (!mainPR) {
      // A retry can find a signed branch whose PR creation failed. Never reset it.
      let branchTip;
      try {
        branchTip = await tip(branchMain);
      } catch (error) {
        if (error.status !== 404) throw error;
      }
      if (branchTip && branchTip !== mainTip) {
        if (!(await contains(mainTip, branchTip))) throw new Error("Main sync branch has diverged");
        for (const [path, text] of Object.entries(updated)) {
          if ((await file(path, branchTip)) !== text)
            throw new Error("Existing main sync branch has unexpected release files");
        }
      } else {
        if (!branchTip) await createBranch(branchMain, mainTip);
        // GitHub signs commits created with this API; no unsigned local commits.
        await github.graphql(
          `mutation($input: CreateCommitOnBranchInput!) { createCommitOnBranch(input: $input) { commit { oid } } }`,
          {
            input: {
              branch: { repositoryNameWithOwner: `${owner}/${repo}`, branchName: branchMain },
              expectedHeadOid: mainTip,
              message: { headline: `chore: sync release ${version}` },
              fileChanges: { additions },
            },
          },
        );
      }
    }
    const signed = await github.rest.repos.getCommit({ owner, repo, ref: branchMain });
    if (!signed.data.commit.verification.verified)
      throw new Error("Main sync commit is not verified");
    if (!(await contains(commit, signed.data.sha)))
      throw new Error("Main sync branch lost release ancestry");
    for (const [path, text] of Object.entries(updated)) {
      if ((await file(path, signed.data.sha)) !== text)
        throw new Error("Main sync PR has unexpected release files");
    }
    mainPR = await ensurePR(mainPR, branchMain, "main");
    await github.graphql(
      `mutation($id: ID!) { enablePullRequestAutoMerge(input: {pullRequestId: $id, mergeMethod: MERGE}) { pullRequest { number } } }`,
      { id: mainPR.node_id },
    );
    // Bound the wait. Rerunning resumes the same PR without changing version/files.
    for (let attempt = 0; attempt < 60; attempt++) {
      ({ data: mainPR } = await github.rest.pulls.get({ owner, repo, pull_number: mainPR.number }));
      if (mainPR.merged) break;
      if (mainPR.state === "closed") throw new Error("Main sync PR was closed without merging");
      await wait(10000);
    }
    if (!mainPR.merged)
      throw new Error("Timed out waiting for main sync; merge the existing PR and retry");
  }
  // Fetch again only after the main PR has merged. This branch is never reused
  // for main, and never force-pushed, even when GitHub auto-deletes the first one.
  mainTip = await tip("main");
  if (!(await contains(commit, mainTip))) throw new Error("Main no longer contains the release");
  for (const [path, text] of Object.entries(updated)) {
    if ((await file(path, mainTip)) !== text)
      throw new Error("Main changed release files during sync; inspect before retrying");
  }
  if (await contains(mainTip, await tip("develop"))) {
    await report("Already synced");
    return;
  }
  if (!developPR || !developPR.merged_at) {
    if (!developPR) await createBranch(branchDevelop, mainTip);
    developPR = await ensurePR(developPR, branchDevelop, "develop");
  } else {
    throw new Error("Develop sync was reverted; inspect before retrying");
  }
  await report("Develop PR ready for independent checks and review");
}
