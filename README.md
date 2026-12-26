# Agent Quest

Watch your Claude Code agents work, as a real-time strategy game in your browser.

![A green peon works in a lava dungeon, with its portrait in the bottom left corner](docs/peon.jpg)

Every project folder is a dungeon. Your sessions are the chiefs, and their sub-agents are little peons that dig, chop and hammer while they work. Click one to see its portrait, what it is doing and who it talks to.

| The whole realm | Listen in on two agents |
| --- | --- |
| ![Map with all dungeons around the base camp](docs/realm.jpg) | ![Two agents talking, with portraits and a parchment](docs/talk.jpg) |

The pictures come from the built-in demo. Its agents, projects and messages are made up.

## Run it

You need [Node.js](https://nodejs.org) 22 or newer. There is nothing else to install.

```bash
git clone https://github.com/bugenzi/agent-quest.git
cd agent-quest
npm start
```

Open <http://localhost:4322>. To stop it, press Ctrl+C in the terminal.

No sessions yet, or just want a look? Open <http://localhost:4322/?demo=1>.

### With Docker

```bash
docker compose up -d
```

This mounts only `~/.claude/projects`, read-only. `docker compose down` stops it.

## What you see

| On the map | What it is |
| --- | --- |
| Dungeon | A project folder |
| Chief | A Claude Code session |
| Peon | A sub-agent |
| Swinging a tool | The agent is working |
| Guild hall | A service the agent uses, such as GitHub or Linear |
| Base camp | Where agents rest when the map shows everyone |

The map groups agents by chat: each chief has its helpers around it, with a ring in the same colour. Switch to **Everyone** above the list to see each agent where its own work is, together with sessions that programs run in the background.

You can watch live, or replay the past at up to 300x. The other pages show conversations, numbers, your memory notes and a list of all sessions.

| Key | Action |
| --- | --- |
| Arrows | Move the map |
| `+` `-` | Zoom |
| Space | Play or pause |
| `L` | Back to live |
| Ctrl/Cmd+F | Search agents |
| Esc | Close |

## Your data stays on your machine

- **It reads** `~/.claude/projects`: the chats Claude Code saves there, and your memory notes. It never changes them.
- **It writes** only a cache in `.data/`, with short pieces of your chats. Delete the folder any time.
- **It sends nothing out.** It loads no outside files and has no tracking. It listens on `127.0.0.1` only.
- **It hides secrets** such as API keys, passwords, tokens and email addresses before showing or caching text. This is a best effort. A password written in a normal sentence, or a key type it does not know, can still show.

There is no login. Do not put it on a network or a public server, and look closely at a screenshot of your own sessions before you share it.

## Settings

Set these as environment variables, for example `PORT=5000 npm start`.

| Name | Default | What it does |
| --- | --- | --- |
| `PORT` | `4322` | Port of the page |
| `CLAUDE_PROJECTS` | `~/.claude/projects` | Folder with the chats |
| `DATA_DIR` | `.data` | Folder for the cache |
| `HOST_HOME` | your home folder | Home folder used in the chats, needed in Docker |
| `BIND` | `127.0.0.1` | Address to listen on. Leave it, unless you run in a container |

## If something is wrong

- **The map is empty.** Check that `~/.claude/projects` has folders in it. If your chats are elsewhere, set `CLAUDE_PROJECTS`.
- **`EADDRINUSE`.** Another program uses the port. Start with another one: `PORT=5000 npm start`.
- **"host not allowed".** Open the page as `localhost` or `127.0.0.1`. Other names are refused on purpose.
- **The first start is slow.** It reads all your chats once. The next start uses the cache.
- **Something looks out of date.** Stop it, delete `.data/`, and start again.

## References

- [Claude Code](https://claude.com/claude-code) writes the chats this app reads.
- The look is inspired by classic real-time strategy games. All art is drawn by the code in `web/art/`. Nothing is copied from any game.
- Want to help? See [CONTRIBUTING.md](CONTRIBUTING.md).

This is a hobby project. It is not made or endorsed by Anthropic or by any game company.

## License

[MIT](LICENSE)
