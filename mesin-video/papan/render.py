"""Shim kompatibilitas; implementasi renderer frame berada di newmotion.pipeline.frame."""

from newmotion.pipeline.frame.render import periksa_html, render_cepat

__all__ = ["periksa_html", "render_cepat"]
