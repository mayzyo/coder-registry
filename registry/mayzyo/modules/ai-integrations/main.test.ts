import { expect, test } from "bun:test";
import { join } from "node:path";
import { installedConfig, packagedTestPlans } from "./test-util";

const credentials = {
  EXA_API_KEY: "test-exa-key",
  GITHUB_PERSONAL_ACCESS_TOKEN: "test-github-token",
  CONTEXT7_API_KEY: "test-context7-key",
};

test.each(["ai-integrations", "opencode", "ai-assistants"])(
  "%s initializes and passes tests as an isolated registry package",
  async (moduleName) => {
    const plans = await packagedTestPlans(
      join(import.meta.dir, "..", moduleName),
    );
    expect(Object.keys(plans).length).toBeGreaterThan(0);

    if (moduleName === "ai-assistants") {
      const plan = plans.plan_with_integrations;
      const environments = plan.resource_changes.filter(
        (resource) => resource.type === "coder_env",
      );
      expect(environments).toHaveLength(3);
      for (const [name, value] of Object.entries(credentials)) {
        const matches = environments.filter(
          (resource) => resource.change.after.name === name,
        );
        expect(matches).toHaveLength(1);
        expect(matches[0].address).toStartWith("module.ai_integrations.");
        expect(matches[0].change.after.value).toBe(value);
      }

      const opencode = installedConfig(
        plan,
        "module.opencode[0].module.coder_utils.coder_script.install_script",
        "ARG_OPENCODE_CONFIG",
      );
      expect(Object.keys(opencode.mcp.servers).sort()).toEqual([
        "context7",
        "exa",
        "github",
      ]);
      expect(opencode.mcp.servers.github.headers.Authorization).toBe(
        "Bearer {env:GITHUB_PERSONAL_ACCESS_TOKEN}",
      );
    }
  },
  60_000,
);
