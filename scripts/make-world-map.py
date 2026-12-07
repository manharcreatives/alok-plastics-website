"""Builds public/images/backgrounds/world-map-burgundy.webp for the Pan Bharat map (PanIndiaMap).

Inputs (download once, public domain, Natural Earth):
  gray_sr_w.tif    https://raw.githubusercontent.com/nvkelso/natural-earth-raster/master/50m_rasters/GRAY_50M_SR_W/GRAY_50M_SR_W.tif
  land50.geojson   https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_land.geojson
Run from the folder holding those two files:  python make-world-map.py
Needs: numpy, opencv-python, tifffile, pillow. Writes world-map-burgundy.(png|webp) to ./out/.
Keep LAT_TOP / LAT_BOT in step with src/components/sections/worldMapData.ts.
"""
import os
os.makedirs('out', exist_ok=True)
import numpy as np, cv2, json, tifffile
from PIL import Image

LAT_TOP, LAT_BOT = 84.0, -58.0
SRC = tifffile.imread('gray_sr_w.tif')            # 5400 x 10800, equirectangular, 90..-90
h0 = SRC.shape[0]
y0 = int((90-LAT_TOP)/180*h0); y1 = int((90-LAT_BOT)/180*h0)
crop = SRC[y0:y1].astype(np.float32)
W = 3200; H = round(W*(y1-y0)/SRC.shape[1])
print('out size', W, H)
rel = cv2.resize(crop, (W, H), interpolation=cv2.INTER_AREA)/255.0

# land mask from Natural Earth 50m land polygons, 2x supersampled
SS = 2
mask = np.zeros((H*SS, W*SS), np.uint8)
def proj(lon, lat):
    return ((lon+180)/360*W*SS, (LAT_TOP-lat)/(LAT_TOP-LAT_BOT)*H*SS)
gj = json.load(open('land50.geojson'))
for f in gj['features']:
    g = f['geometry']
    polys = g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]
    for poly in polys:
        for k, ring in enumerate(poly):
            pts = np.array([proj(lo, la) for lo, la in ring], np.float32)
            pts = np.round(pts*16).astype(np.int32)
            cv2.fillPoly(mask, [pts], 255 if k==0 else 0, lineType=cv2.LINE_AA, shift=4)
land = cv2.resize(mask, (W, H), interpolation=cv2.INTER_AREA).astype(np.float32)/255.0
print('land fraction', land.mean())

def hexrgb(h): h=h.lstrip('#'); return np.array([int(h[i:i+2],16) for i in (0,2,4)], np.float32)/255.0
NIGHT = hexrgb('2E0A0F'); DEEP = hexrgb('3E131A'); BUR = hexrgb('581C25'); BRIGHT = hexrgb('8A2C38')
ROSE = hexrgb('C35A61'); PALE = hexrgb('E3B5B8')

# --- land: relief -> burgundy ramp
r = rel.copy()
lm = land > 0.5
lo, hi = np.percentile(r[lm], [3, 99.5])
t = np.clip((r-lo)/(hi-lo), 0, 1)
# detail layer (local contrast) so ridges read crisply
blur = cv2.GaussianBlur(r, (0,0), 14)
detail = np.clip((r-blur)*3.2, -0.5, 0.5)
t = np.clip(t*0.80 + 0.10 + detail*0.9, 0, 1)
stops = [(0.0, DEEP), (0.30, BUR), (0.62, BRIGHT), (0.85, ROSE), (1.0, PALE)]
def ramp(t):
    out = np.zeros(t.shape+(3,), np.float32)
    for (a, ca), (b, cb) in zip(stops[:-1], stops[1:]):
        m = (t>=a)&(t<=b)
        u = ((t-a)/(b-a))[m][:,None]
        out[m] = ca*(1-u)+cb*u
    return out
landc = ramp(t)

# --- ocean: deep burgundy-night, soft central light, vignette
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
cx, cy = (76.8+180)/360*W, (LAT_TOP-30.7)/(LAT_TOP-LAT_BOT)*H
d = np.sqrt(((xx-cx)/W*1.0)**2 + ((yy-cy)/H*0.55)**2)
glow = np.exp(-(d/0.33)**2)[...,None]                       # light pooling over India
ocean = NIGHT*(1-0.0) + (DEEP-NIGHT)*0.55*glow
ocean = ocean + (BUR-NIGHT)*0.22*glow
# ocean depth hint from raster (subtle texture)
ocean = ocean + ((rel[...,None]-rel.mean())*0.05)

# --- composite
m3 = land[...,None]
img = ocean*(1-m3) + landc*m3

# coast glow outside land + rim light on the coast
soft = cv2.GaussianBlur(land, (0,0), 7)
halo = np.clip(soft*(1-land), 0, 1)[...,None]*0.55
img = img + ROSE*halo*0.20
edge = np.clip(land - cv2.erode(land, np.ones((3,3),np.uint8)), 0, 1)[...,None]
edge = cv2.GaussianBlur(edge, (0,0), 0.8)[...,None] if edge.ndim==2 else edge
img = img + PALE*np.clip(cv2.GaussianBlur((land - cv2.erode(land, np.ones((3,3),np.uint8))), (0,0), 0.9),0,1)[...,None]*0.28

# spotlight on India: lift land brightness gently near the origin
land_lift = (np.exp(-(d/0.22)**2)*0.22)[...,None]*m3
img = img + (ROSE-BUR)*0.30*land_lift

# vignette to the frame colour (edges == burgundy-night so the frame blends seamlessly)
vx = np.clip(np.minimum(xx, W-1-xx)/(W*0.06), 0, 1); vy = np.clip(np.minimum(yy, H-1-yy)/(H*0.10), 0, 1)
vig = (vx*vy)[...,None]; vig = vig*vig*(3-2*vig)
img = NIGHT*(1-vig) + img*vig

# film grain
rng = np.random.default_rng(7)
img = img + rng.normal(0, 0.010, (H, W, 1)).astype(np.float32)
img = np.clip(img, 0, 1)
out = Image.fromarray((img*255).astype(np.uint8))
out.save('out/world-map-burgundy.png')
out.save('out/world-map-burgundy.webp', quality=82, method=6)
import os; print('webp KB', os.path.getsize('out/world-map-burgundy.webp')//1024)
out.resize((1600, round(1600*H/W))).save('out/_preview.png')
