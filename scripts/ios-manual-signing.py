#!/usr/bin/env python3
"""Stellt im Xcode-Projekt NUR die Release-Konfiguration des App-Targets auf
manuelle Signatur um und setzt die Build-Nummer.

Bewusst nicht per xcodebuild-Argument: Dort würden Profil und Identität auch
für die Swift-Pakete von Capacitor gelten, und deren Build scheitert dann mit
„does not support provisioning profiles“.

Aufruf: ios-manual-signing.py <project.pbxproj> <bundle-id> <team-id> <profil-uuid> <identität> <build-nummer>
"""
import re, sys

pbx, bundle, team, uuid, ident, build = sys.argv[1:7]
s = open(pbx, encoding="utf-8").read()

blocks = list(re.finditer(r"/\* Release \*/ = \{\s*isa = XCBuildConfiguration;.*?name = Release;", s, re.S))
ziel = [b for b in blocks if f"PRODUCT_BUNDLE_IDENTIFIER = {bundle};" in b.group(0)]
if len(ziel) != 1:
    sys.exit(f"Erwartet genau eine Release-Konfiguration mit {bundle}, gefunden: {len(ziel)}")
b = ziel[0]
block = b.group(0)
for key in ("CODE_SIGN_STYLE", "DEVELOPMENT_TEAM", "PROVISIONING_PROFILE_SPECIFIER", "PROVISIONING_PROFILE",
            '"CODE_SIGN_IDENTITY[sdk=iphoneos*]"', "CODE_SIGN_IDENTITY", "CURRENT_PROJECT_VERSION"):
    block = re.sub(r"\n\s*" + re.escape(key) + r" = [^;]*;", "", block)
neu = (f"\n\t\t\t\tCODE_SIGN_STYLE = Manual;"
       f"\n\t\t\t\tDEVELOPMENT_TEAM = {team};"
       f"\n\t\t\t\tPROVISIONING_PROFILE_SPECIFIER = \"{uuid}\";"
       f"\n\t\t\t\t\"CODE_SIGN_IDENTITY[sdk=iphoneos*]\" = \"{ident}\";"
       f"\n\t\t\t\tCURRENT_PROJECT_VERSION = {build};")
block = block.replace("buildSettings = {", "buildSettings = {" + neu, 1)
s = s[:b.start()] + block + s[b.end():]
open(pbx, "w", encoding="utf-8").write(s)
print(f"Release-Signatur gesetzt: Team {team}, Profil {uuid}, Identität {ident}, Build {build}")
