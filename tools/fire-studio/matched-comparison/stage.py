"""Reproduce the reviewed comparison in a separately served, fresh directory."""
import hashlib
import json
import os
import shutil
import subprocess
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
SOURCE = ROOT / "outputs/cybrdelic-type/elements/motion/bending/sigils/02/fire-live"
LOCK = json.loads((HERE / "source-lock.json").read_text())
WORK = HERE / "fixture"


def digest(path):
    return hashlib.sha256(path.read_bytes().replace(b"\r\n", b"\n")).hexdigest() if path.exists() else None


def main():
    if WORK.exists():
        raise SystemExit("Fixture exists. Keep previous captures; use a fresh review checkout.")
    for name, metadata in LOCK["files"].items():
        if digest(SOURCE / name) != metadata["base_sha256"]:
            raise SystemExit(f"Source changed from reviewed base: {name}")
    # Runtime geometry is large. Copy authored scripts, link unchanged local
    # asset directories for read-only serving, and never patch a symlink.
    assets = {SOURCE / "source", SOURCE / "pyro-gpu/objects", SOURCE / "pyro-gpu/source-previews"}
    def ignore_assets(parent, names):
        return [name for name in names if Path(parent) / name in assets]
    shutil.copytree(SOURCE, WORK, ignore=ignore_assets)
    for source in assets:
        if source.is_dir():
            target = WORK / source.relative_to(SOURCE)
            target.symlink_to(source, target_is_directory=True)
    for name, metadata in LOCK["files"].items():
        if metadata["base_sha256"] is not None:
            target = WORK / name
            target.write_bytes(target.read_bytes().replace(b"\r\n", b"\n"))
    patch = str(HERE / "fixture.patch")
    env = {**os.environ, "GIT_CEILING_DIRECTORIES": str(HERE)}
    subprocess.run(["git", "apply", "--unidiff-zero", "--whitespace=nowarn", "--check", patch], cwd=WORK, env=env, check=True)
    subprocess.run(["git", "apply", "--unidiff-zero", "--whitespace=nowarn", patch], cwd=WORK, env=env, check=True)
    for name, metadata in LOCK["files"].items():
        if digest(WORK / name) != metadata["fixture_sha256"]:
            raise SystemExit(f"Staged fixture digest mismatch: {name}")
    print(f"Staged isolated Fire Studio fixture: {WORK}")


if __name__ == "__main__":
    main()
