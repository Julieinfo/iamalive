# Smallest image for "I Am Alive". Final image = one 7 KB web server + 2 files.
# Everything below runs at BUILD time; the running container downloads nothing.

# ---- Stage 1: asmttpd, a web server written in x86-64 assembly ----
FROM --platform=linux/amd64 debian:stable-slim AS server
RUN apt-get update \
 && apt-get install -y --no-install-recommends ca-certificates git make yasm binutils \
 && git clone https://github.com/nemasu/asmttpd /src \
 && git -C /src checkout d5e441752b90d4380d05059c63bd36b38db037ed \
 && make -C /src release \
 && ld -z noseparate-code /src/main.o -o /src/asmttpd \
 && strip -s /src/asmttpd
# ^ relink: by default ld pads headers and code onto separate 4 KiB pages
#   (13840 B). Without that padding: 7168 B, still W^X (code R-X, data RW-).

# ---- Stage 2: pack the site (see build-site.mjs) ----
#   CSS + JS minified and inlined, unused assets dropped, then the whole page
#   compressed with zopfli into g.bin + a tiny index.html loader.
FROM node:22-alpine AS site
WORKDIR /app
RUN apk add --no-cache zopfli && npm install --no-save --silent esbuild@0.28.2
COPY index.html build-site.mjs ./
COPY css css
COPY js js
COPY assets assets
RUN node build-site.mjs

# ---- Stage 3: assemble one flat tree, so the final image has ONE layer ----
#   No sub-folders: each folder would cost a 4 KiB disk block.
FROM debian:stable-slim AS out
COPY --from=site /app/dist/ /out/www/
COPY --from=server /src/asmttpd /out/asmttpd
RUN chmod -R a+rX /out

# ---- Final image: server + site, nothing else ----
FROM scratch
COPY --from=out /out /
USER 65534
ENTRYPOINT ["/asmttpd", "/www", "8080"]