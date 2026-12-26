#!/bin/bash
# ./bauen.sh <trockenbau|geldverteiler> <Ordner der Web-App>   (braucht Node, nsis, imagemagick)
set -e; cd "$(dirname "$0")"; id=$1; o=out/$id
node prepare.js "$id" "$2" "$o"
npx electron-builder --projectDir "$o" --linux --win --x64
j(){ node -p "require('./$o/package.json').$1"; }
convert "$o/build/icon.png" -define icon:auto-resize=256,128,64,48,32,16 "$o/build/icon.ico"
N=$(j productName); V=$(j version)
makensis -V2 -DNAME="$N" -DEXE="$(j name)" -DVERSION="$V" -DID="$id" -DSRC="$PWD/$o/dist/win-unpacked" -DICON="$PWD/$o/build/icon.ico" -DOUT="$PWD/$o/dist/${N// /_}_Windows_Setup_$V.exe" windows-setup.nsi
ls -la "$o"/dist/*.{AppImage,deb,exe}
