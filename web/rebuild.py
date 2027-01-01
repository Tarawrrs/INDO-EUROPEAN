"""Create a fresh, auditable web bundle from the public NC22 ZIP."""
import concurrent.futures
import hashlib
from pathlib import Path
import subprocess
import sys
import zipfile

ARCHIVE_SHA256 = "85d08e3c6825cfb56110908a38633160ecce293e66232aa24e488468176e1aed"
HERE = Path(__file__).resolve().parent


def main():
    if len(sys.argv) != 3:
        raise SystemExit("Usage: python3 web/rebuild.py NC22-v1.0.0.zip NEW_WORK_DIRECTORY")
    archive, work = [Path(p).resolve() for p in sys.argv[1:]]
    with archive.open('rb') as stream:
        if hashlib.file_digest(stream, 'sha256').hexdigest() != ARCHIVE_SHA256:
            raise SystemExit("Use the unmodified NC22 v1.0.0 archive.")
    work.mkdir(parents=True, exist_ok=False)
    with zipfile.ZipFile(archive) as bundle:
        bundle.extractall(work)

    def run(job):
        subprocess.run([sys.executable, HERE / 'build.py', work, job], check=True)

    jobs = 'a q c examples dictlsj dictdc dictmw ftslsj ftsdc ftsmw meta hot sandhi'
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as workers:
        list(workers.map(run, jobs.split()))
    run('finish')
    subprocess.run([sys.executable, HERE / 'audit.py', work / 'dist'], check=True)
    subprocess.run(['node', HERE / 'pack-test.cjs', work / 'dist'], check=True)
    lookups = work / 'INDO-EUROPEAN-NC22/data/study/lookups.json'
    subprocess.run(['node', HERE / 'comparisons.cjs', work / 'dist'], check=True)
    subprocess.run(['node', HERE / 'test.cjs', work / 'dist', lookups], check=True)
    print("Static site:", work / 'dist')


if __name__ == '__main__':
    main()
