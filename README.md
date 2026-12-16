# CreatorDesk Desktop

A cross-platform dark desktop AI workspace for creator operations.

## Supported platforms

- macOS 13 or later (universal Intel + Apple Silicon build)
- Windows 10 and Windows 11 (x64)

## Features in this release

- Desktop chat UI with Claude and GPT provider switching.
- Secure, OS-backed API-key storage via Electron safeStorage.
- Streaming responses through Anthropic Messages and OpenAI Responses APIs.
- YouTube studio assistant for scripts, hooks, metadata, video concepts and planning.
- Facebook studio assistant for posts, captions, reels concepts and community replies.
- Website studio with one-page website text import for grounded SEO and copywriting help.
- Local conversation history, recent chat list, deletion and Markdown export.
- Per-device local settings and website context.
- Project Owner / Administrator label for the single-user local workspace.

## Build installers

Use a macOS or Windows GitHub Actions runner.

- macOS: Actions workflow **Build CreatorDesk for macOS** outputs a universal DMG and ZIP.
- Windows: Actions workflow **Build CreatorDesk for Windows** outputs an NSIS installer and portable EXE for x64 Windows 10/11.

Open the repository's **Actions** tab and download the artifact from a successful build.

## First launch

1. Install and open CreatorDesk.
2. Open Settings.
3. Select OpenAI or Anthropic.
4. Enter your API key and confirm the model name.
5. Save settings and start a chat.

Default models: `gpt-6.2-sol` and `claude-sonnet-5-5`. Model access depends on the API account and provider availability.

API usage is billed by the selected provider. CreatorDesk does not offer free or unlimited API tokens.

## Creator platform limitations

The current app generates creator content drafts and can import public website text. It does not yet sign in to YouTube or Facebook, read private account analytics, or publish posts/videos. Those capabilities need dedicated Google/Meta OAuth apps, API access, platform permissions and additional implementation. Settings provides fields to save the user's channel and Page references but not OAuth authorization.

## Security notes

- API keys are encrypted using the OS credential storage where supported.
- Keys are not committed to this repository.
- Conversation history and imported website notes are stored locally in your per-user app data folder.
- Website import accepts public HTTP(S) pages only and stores extracted text locally.
- The app is unsigned in CI. macOS Gatekeeper and Windows SmartScreen may display warnings. Production distribution should use Apple Developer ID signing/notarization and Windows code signing.

## Developer commands

```bash
npm install
npm start
npm run dist:mac
```

On Windows:

```powershell
npm install
npm start
npm run dist:win
```
