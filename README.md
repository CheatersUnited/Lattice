<p align="center"><img src="assets/logo.png" alt="Lattice logo" width="180"></p>

<h1 align="center">Lattice</h1>

<p align="center"><strong>Power to the players. Credit to the creators.</strong></p>

<p align="center">The website of Hexolium.</p>

Lattice is developed by CheatersUnited. It presents [Hexolium](https://github.com/CheatersUnited/Hexolium), the free and open source trainer for singleplayer games.

- Everyone can browse games, cheats and creators and find the donation links of a creator.
- Downloads come from the latest GitHub release of Hexolium.
- Moderators sign in at `/review` to verify or reject new cheats.

## Development

Lattice requires Node.js 24 and pnpm. The [Hexolium](https://github.com/CheatersUnited/Hexolium) repository has to be located next to this one, because the cheats that are included with Hexolium are added during the build. Set `HEXOLIUM_DIRECTORY` to use another location.

| Command | Purpose |
| --- | --- |
| `pnpm install` | Install the dependencies |
| `pnpm dev` | Start the development server |
| `pnpm build` | Build the website into `.output/` |
| `pnpm start` | Start the built website |
| `pnpm check` | Check the types |
| `pnpm test` | Run the unit tests |

## Configuration

| Variable | Purpose |
| --- | --- |
| `NUXT_NUCLEUS_URL` | Address of [Nucleus](https://github.com/CheatersUnited/Nucleus). Browsers are sent there to sign in, so it has to be public. |
| `NUXT_PUBLIC_SITE_URL` | Address of the website without a slash at the end |
| `NUXT_GITHUB_REPOSITORY` | Repository with the releases |

The variables are read when the website starts. `pnpm dev` also reads them from a `.env` file, see `.env.example`.

Nucleus has to allow `<NUXT_PUBLIC_SITE_URL>/api/session/callback` in `ALLOWED_REDIRECTS`. Loopback addresses are always allowed. The tokens of a moderator are kept in cookies that scripts cannot read. Visitors who do not sign in get no cookies.

## License

[AGPL-3.0](LICENSE)
