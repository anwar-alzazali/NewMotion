"""Bukti visual mosasaurus: dua keadaan, skala kecil, tokoh acuan, dan urutan gerak."""
from __future__ import annotations
import io
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
AKAR=Path(__file__).resolve().parents[3]
def main()->int:
 from newmotion.pipeline.html.pembentuk import buat_html
 from playwright.sync_api import sync_playwright
 tokoh={"jenis_kelamin":"pria","pakaian":{"jenis":"kaus","warna":"#b8a58b"},"kulit":"#d9b48c","rambut":"pendek","warna_rambut":"#2a1c18","wajah":"netral","mata":"buka","hidup":False,"bayangan":False}
 shot=[{"at":0,"horizon":1990,"langit":0,"debu":0,"palet":"pagi","kamera":{"z":1,"x":540,"y":960},"benda":[{"jenis":"mosasaurus","x":280,"y":930,"s":0.88,"terkam":[0,1]},{"jenis":"mosasaurus","x":790,"y":1000,"s":0.23,"terkam":[0,1]}],"boneka":[{**tokoh,"x":540,"y":1470,"s":0.34}]}]
 spek={"latar":"gelap","musik":False,"stempel":False,"dekor":False,"durasi":4,"cerita":{"shot":shot}}
 html=AKAR/"hasil_lembar_mosasaurus.html"; html.write_text(buat_html(spek,str(AKAR/"newmotion"/"data"/"kisah")),encoding="utf-8")
 out=AKAR/"hasil"/"mosasaurus"; out.mkdir(parents=True,exist_ok=True); frames=[]; errors=[]
 try:
  with sync_playwright() as p:
   browser=p.chromium.launch(); page=browser.new_page(viewport={"width":1080,"height":1920},device_scale_factor=1)
   page.on("pageerror",lambda e:errors.append(str(e))); page.goto("file://"+str(html.resolve())); page.wait_for_timeout(450)
   for name,t in [("awal",0.2),("berenang-1",0.8),("berenang-2",1.6),("akhir-terkam",3.2)]:
    page.evaluate(f"setT({t})"); im=Image.open(io.BytesIO(page.screenshot())).convert("RGB"); im.save(out/f"{name}.png"); frames.append(im.crop((20,500,1060,1320)).resize((520,410)))
   browser.close()
 finally: html.unlink(missing_ok=True)
 if errors: raise RuntimeError("; ".join(errors))
 board=Image.new("RGB",(1080,4*450+20),"#e9e5dc"); draw=ImageDraw.Draw(board); font=ImageFont.load_default()
 for i,(name,im) in enumerate(zip(["Awal · terkam 0","Berenang · transisi","Berenang · transisi","Akhir · terkam 1"],frames)):
  y=5+i*450; draw.text((15,y),name+" | besar + seperempat layar | tokoh acuan",fill="#17130f",font=font); board.paste(im,(15,y+22))
 board.save(out/"lembar-dua-keadaan-dan-urutan.png"); print(out); return 0
if __name__=="__main__": raise SystemExit(main())
