"""Cleanup is restricted to generated output and protects secrets/live data."""

from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))
from deployment.cleanup import clean


class CleanupTests(unittest.TestCase):
    def setUp(self):
        self.temporary = tempfile.TemporaryDirectory(prefix="makan-cleanup-")
        self.addCleanup(self.temporary.cleanup)
        self.root = Path(self.temporary.name)

    def write(self, name, data=b"generated"):
        path = self.root / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(data)
        return path

    def run_clean(self, **kwargs):
        return clean(self.root, activity=(set(), set()), **kwargs)

    def test_generated_outputs_are_removed_and_source_inputs_remain(self):
        garbage = [self.write(p) for p in ("artifacts/qa/trace.zip", "tmp/obsolete/cache.bin",
                   "landing/apps/web/playwright-report/index.html", "learn/web/output/review/run/screenshot.png",
                   "testlearn/web/tmp/trace.zip", "management/maintenance/generated/result.json",
                   "testmanagement/test-results/result.json")]
        source = [self.write(p) for p in ("learn/web/src/page.tsx", "learn/web/tests/unit/a.test.ts",
                  "learn/web/design/reference-v5/source.pdf", "learn/web/output/pdf/delivery.pdf",
                  "DEPLOYMENT.fa.md", "learn/web/node_modules/package.json")]
        result = self.run_clean()
        self.assertEqual(len(garbage), result["files"])
        self.assertEqual(len(garbage) * len(b"generated"), result["bytes"])
        self.assertFalse(result["errors"])
        self.assertTrue(all(not p.exists() for p in garbage))
        self.assertTrue(all(p.exists() for p in source))

    def test_credentials_sessions_databases_and_backups_are_preserved(self):
        subprocess.run(["git", "init", "-q", str(self.root)], check=True)
        names = [".env.production", ".deployment/backups/current/data.dump", ".git/operator-metadata",
                 "learn/web/.makan-sessions/session.json", "learn/web/tmp/.env.local",
                 "learn/web/tmp/.makan-sessions/session.json", "learn/web/tmp/private.key",
                 "learn/web/tmp/backup.sqlite3", "learn/web/tmp/storage-state.json",
                 "learn/web/tmp/database.dump", "learn/web/tmp/db-backup.sql.gz",
                 "learn/web/tmp/private.key.old", "learn/web/tmp/backups/data.tar.gz",
                 "learn/web/tmp/.auth/user.json"]
        paths = [self.write(name) for name in names]
        self.write("learn/web/tmp/obsolete.log")
        result = self.run_clean()
        self.assertEqual(1, result["files"])
        self.assertTrue(all(path.exists() for path in paths))

    def test_tracked_files_nested_checkouts_and_delivered_documents_survive(self):
        subprocess.run(["git", "init", "-q", str(self.root)], check=True)
        tracked = self.write("artifacts/fixture.json")
        subprocess.run(["git", "-C", str(self.root), "add", "-f", "--", "artifacts/fixture.json"], check=True)
        nested = self.write("tmp/backend/.git", b"gitdir: ../worktree-metadata")
        source = self.write("tmp/backend/src/app.py")
        deliverable = self.write("tmp/report.pdf")
        generated = self.write("artifacts/qa/obsolete.png")
        result = self.run_clean()
        self.assertEqual(1, result["files"])
        self.assertTrue(all(path.exists() for path in (tracked, nested, source, deliverable)))
        self.assertFalse(generated.exists())

    def test_dry_run_has_no_deletions(self):
        path = self.write("learn/web/output/review/run/image.png")
        result = self.run_clean(dry_run=True)
        self.assertEqual(1, result["files"])
        self.assertTrue(path.exists())

    def test_symlinked_parent_or_child_cannot_delete_other_data(self):
        external = self.write("unclassified/important.txt")
        (self.root / "learn/web").mkdir(parents=True)
        (self.root / "learn/web/tmp").symlink_to(external.parent, target_is_directory=True)
        directory = self.root / "testlearn/web/tmp"
        directory.mkdir(parents=True)
        (directory / "outside").symlink_to(external.parent, target_is_directory=True)
        self.run_clean()
        self.assertEqual(b"generated", external.read_bytes())
        self.assertTrue((directory / "outside").is_symlink())

    def test_live_review_outputs_are_preserved_while_other_projects_are_cleaned(self):
        active = self.write("testlearn/web/output/review/live/index.html")
        obsolete = self.write("learn/web/output/review/old/image.png")
        result = clean(self.root, activity=(set(), {self.root / "testlearn/web"}))
        self.assertTrue(active.exists())
        self.assertFalse(obsolete.exists())
        self.assertEqual(1, result["files"])

    def test_a_process_inside_a_temporary_checkout_prevents_its_removal(self):
        path = self.write("learn/web/tmp/checkout/src/index.ts")
        result = clean(self.root, activity=({path.parent}, set()))
        self.assertEqual(0, result["files"])
        self.assertTrue(path.exists())

    def test_repeated_cleanup_is_idempotent(self):
        self.write("management/test-results/test.png")
        self.run_clean()
        self.assertEqual(0, self.run_clean()["files"])
