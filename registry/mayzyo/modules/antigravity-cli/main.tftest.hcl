mock_provider "coder" {}

run "plan_with_defaults" {
  command = plan

  variables {
    agent_id = "test-agent-id"
  }

  assert {
    condition     = output.binary_path == "$HOME/.local/bin/agy"
    error_message = "binary_path should default to the official installer location"
  }

  assert {
    condition     = local.module_directory == "$HOME/.coder-modules/mayzyo/antigravity-cli"
    error_message = "module_directory should use the standard mayzyo/antigravity-cli root"
  }
}
