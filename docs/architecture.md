# Architecture

Pure core in `src/lib/afericao.js`, browser demo in `src/main.js`, local SaaS server in `src/server.mjs`. State is in memory in this delivery. Production needs a database with tenant isolation, HTTPS and environment passwords. No document or image is ever received or stored.
