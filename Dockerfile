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
#   Build args (see build-site.mjs), all on by default:
#   - ONLY_USED=1: ship only the mascot moods / inventions the code names
#     (each mood written in full somewhere: 'happy', not 'ha' + 'ppy').
#   - WEBP=1: every PNG becomes WebP. Pixel-art sprites lossless
#     (identical pixels), others lossy q85: ~-60 % vs PNG.
#   - MAX_PX=1200: photos shrunk to 1200 px max (lamp/key: 4x their on-screen size).
#   - MEDIA=1: music -> Opus 48 kbps, intro video -> 640 px, H.264, mono sound.
#   - MUSIC=0: no music in the image (1 s of silence instead, nothing breaks).
#     Build with --build-arg MUSIC=1 to ship it again (+3.6 MB).
#   - INLINE_MAX=4096: images under 4 KB go inside g.bin, since each file
#     costs at least a 4 KiB disk block.
#   ffmpeg & co. only exist in this build stage, never in the final image.
#   With WEBP=0 the PNGs are shrunk instead:
#   - pngquant: down to a 256-colour palette (~-68 % on the mascot, visually identical)
#     exit 98/99 = "would not be smaller / quality not reachable": keep the original
#   - oxipng: lossless re-compression + strips metadata (same pixels)
FROM node:22-alpine AS site
WORKDIR /app
RUN apk add --no-cache zopfli pngquant oxipng libwebp-tools ffmpeg \
 && npm install --no-save --silent esbuild@0.28.2
COPY index.html build-site.mjs ./
COPY css css
COPY js js
COPY assets assets
ARG ONLY_USED=1 WEBP=1 MAX_PX=1200 MEDIA=1 MUSIC=0 INLINE_MAX=4096
RUN ONLY_USED=$ONLY_USED WEBP=$WEBP MAX_PX=$MAX_PX MEDIA=$MEDIA MUSIC=$MUSIC INLINE_MAX=$INLINE_MAX node build-site.mjs \
 && for f in dist/*.png; do [ -e "$f" ] || continue; \
      pngquant --force --skip-if-larger --strip --quality 70-95 --speed 1 --output "$f" "$f" || [ $? -ge 98 ]; \
    done \
 && find dist -name '*.png' -exec oxipng -q -o max --strip all {} +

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
