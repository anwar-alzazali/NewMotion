"""Adapter proses untuk pipeline produksi NewMotion."""

from __future__ import annotations

import os
import subprocess
import sys
from dataclasses import dataclass
from pathlib import Path


@dataclass(frozen=True)
class HasilRender:
    kode_keluar: int
    stdout: str
    stderr: str


class AdapterPipelineNewMotion:
    """Jalankan pipeline NewMotion sebagai proses terpisah."""

    def __init__(self, akar_proyek, batas_waktu, log=None):
        self.akar_proyek = Path(akar_proyek).resolve()
        self.batas_waktu = batas_waktu
        self.log = log

    def render(self, spesifikasi, keluaran, argumen_tambahan=()):
        perintah = [
            sys.executable,
            "-m",
            "newmotion.pipeline.produksi",
            str(Path(spesifikasi).resolve()),
            "-o",
            str(Path(keluaran).resolve()),
            *(str(argumen) for argumen in argumen_tambahan),
        ]
        env = os.environ.copy()
        jalur = [str(self.akar_proyek)]
        if env.get("PYTHONPATH"):
            jalur.append(env["PYTHONPATH"])
        env["PYTHONPATH"] = os.pathsep.join(jalur)
        if self.log:
            self.log.info("Menjalankan pipeline NewMotion: %s", perintah)
        try:
            hasil = subprocess.run(
                perintah,
                cwd=self.akar_proyek,
                env=env,
                capture_output=True,
                text=True,
                timeout=self.batas_waktu,
                check=False,
            )
            return HasilRender(hasil.returncode, hasil.stdout, hasil.stderr)
        except subprocess.TimeoutExpired as galat:
            stdout = galat.stdout.decode(errors="replace") if isinstance(galat.stdout, bytes) else (galat.stdout or "")
            stderr = galat.stderr.decode(errors="replace") if isinstance(galat.stderr, bytes) else (galat.stderr or "")
            pesan = f"Pipeline NewMotion melewati batas waktu {self.batas_waktu} detik."
            return HasilRender(124, stdout, (stderr + "\n" + pesan).strip())
