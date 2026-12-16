# CreatorDesk Desktop

This repository is being used to build CreatorDesk for macOS. The application source is stored in `CreatorDesk-Mac-Build-Package.zip` and is unpacked by the macOS GitHub Actions workflow.

## Build the macOS installer

1. Open the **Actions** tab.
2. Select **Build CreatorDesk for macOS**.
3. Choose **Run workflow** on the `main` branch.
4. When the run completes, open its summary and download the `CreatorDesk-macOS-universal` artifact. It contains a `.dmg` and `.zip` build.

The app is unsigned unless Apple Developer ID signing and notarization credentials are configured. You may see a macOS Gatekeeper warning when opening an unsigned build.

CreatorDesk supports separate Anthropic Claude and OpenAI GPT API keys. API use is billed by those providers; the app does not provide unlimited tokens. You must add your own API keys in the app's Settings.
