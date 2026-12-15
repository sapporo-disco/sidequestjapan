#!/bin/sh
for f in *.b64; do base64 -d "$f" > "${f%.b64}"; done
ls *.jpg | wc -l
