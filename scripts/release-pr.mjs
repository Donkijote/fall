// A small GitHub adapter shared by release preparation and snapshot sync.
// Branches are immutable on retry; API commits are GitHub-signed and verified.
export async function readVersionFile(github, repo, path, ref) {
  const { data } = await github.rest.repos.getContent({ ...repo, path, ref });
  return Buffer.from(data.content, "base64").toString("utf8");
}

export async function versionPR({ github, repo, branch, base, start, files, title, body, labels }) {
  const prs = await github.paginate(github.rest.pulls.list, {
    ...repo,
    head: `${repo.owner}:${branch}`,
    base,
    state: "all",
    per_page: 100,
  });
  let pr =
    prs.find((item) => item.state === "open") ?? prs.find((item) => item.merged_at) ?? prs[0];
  if (pr?.state === "closed" && !pr.merged_at)
    throw new Error(`Reopen PR #${pr.number} before retrying`);
  if (pr?.merged_at) return pr;
  if (!pr) {
    let sha;
    try {
      sha = (await github.rest.git.getRef({ ...repo, ref: `heads/${branch}` })).data.object.sha;
    } catch (error) {
      if (error.status !== 404) throw error;
      await github.rest.git.createRef({ ...repo, ref: `refs/heads/${branch}`, sha: start });
      sha = start;
    }
    const additions = [];
    for (const [path, content] of Object.entries(files)) {
      if ((await readVersionFile(github, repo, path, sha)) !== content) {
        if (sha !== start)
          throw new Error(
            `Existing ${branch} has different version files; inspect it before retrying`,
          );
        additions.push({ path, contents: Buffer.from(content).toString("base64") });
      }
    }
    if (additions.length) {
      const result = await github.graphql(
        `mutation($input: CreateCommitOnBranchInput!) { createCommitOnBranch(input: $input) { commit { oid } } }`,
        {
          input: {
            branch: { repositoryNameWithOwner: `${repo.owner}/${repo.repo}`, branchName: branch },
            expectedHeadOid: sha,
            message: { headline: title },
            fileChanges: { additions },
          },
        },
      );
      sha = result.createCommitOnBranch.commit.oid;
    }
    const { data: commit } = await github.rest.repos.getCommit({ ...repo, ref: sha });
    if (!commit.commit.verification.verified)
      throw new Error("Generated commit is not verified; refusing to open PR");
    ({ data: pr } = await github.rest.pulls.create({ ...repo, head: branch, base, title, body }));
  }
  const { data: creator } = await github.rest.users.getAuthenticated();
  await github.rest.issues.setLabels({ ...repo, issue_number: pr.number, labels });
  await github.rest.issues.addAssignees({
    ...repo,
    issue_number: pr.number,
    assignees: [creator.login],
  });
  return pr;
}
