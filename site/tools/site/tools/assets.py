from PIL import Image, ImageDraw, ImageChops
import os, colorsys, json, math

SRC='/workspace/fh/src/painted'
AB='/workspace/finding/src/assets/blooms'
FB='/workspace/finding/src/assets/foliage'
os.makedirs(AB,exist_ok=True); os.makedirs(FB,exist_ok=True)

# crop boxes found earlier (l,t,r,b) per art
CROPS={
 'rose-red':(141,45,358,262),'rose-blush':(51,8,233,190),'rose-coral':(140,86,335,281),
 'rose-pink':(109,24,282,197),'rose-plum':(67,0,212,145),'rose-yellow':(1,179,259,437),
 'rose-ivory':(100,74,254,228),'peony-pink':(19,108,216,305),'peony-ivory':(162,16,284,138),
 'tulip-plum':(107,39,311,243),'ranunculus-orange':(126,0,284,158),'sunflower-yellow':(11,29,178,196),
 'daisy-white':(39,91,217,269),'hydrangea-white':(170,10,320,160),'carnation-coral':(132,0,318,186),
}

def load(name):
    return Image.open(os.path.join(SRC,name+'.webp')).convert('RGBA')

def recolor(im, mode, val):
    px=im.load(); w,h=im.size
    if mode=='hue':
        th=val/360.0
        for y in range(h):
            for x in range(w):
                r,g,b,a=px[x,y]
                if a<8: continue
                H,S,L=colorsys.rgb_to_hls(r/255,g/255,b/255)
                r2,g2,b2=colorsys.hls_to_rgb(th,L,S)
                px[x,y]=(int(r2*255),int(g2*255),int(b2*255),a)
    elif mode=='tint':
        tr,tg,tb=[int(val[i:i+2],16)/255 for i in (0,2,4)]
        for y in range(h):
            for x in range(w):
                r,g,b,a=px[x,y]
                if a<8: continue
                px[x,y]=(int(min(255,r*tr*1.06)),int(min(255,g*tg*1.06)),int(min(255,b*tb*1.06)),a)
    return im

def atlas(im, box, size=224):
    c=im.crop(box)
    # flatten alpha over the mean opaque colour so petals never show holes
    px=c.load(); w,h=c.size
    tot=[0,0,0]; n=0
    for y in range(0,h,3):
        for x in range(0,w,3):
            r,g,b,a=px[x,y]
            if a>200: tot[0]+=r; tot[1]+=g; tot[2]+=b; n+=1
    bg=(255,253,248)
    flat=Image.new('RGB',(w,h),bg)
    flat.paste(c,(0,0),c)
    return flat.resize((size,size), Image.LANCZOS)

# ---- bloom atlases: (file, source art, box, recolor params or None)
JOBS=[
 ('rose-red','rose-red',None),('rose-blush','rose-blush',None),('rose-coral','rose-coral',None),
 ('rose-pink','rose-pink',None),('rose-plum','rose-plum',None),('rose-yellow','rose-yellow',None),
 ('rose-ivory','rose-ivory',None),
 ('peony-pink','peony-pink',None),('peony-ivory','peony-ivory',None),
 
 ('tulip-plum','tulip-plum',None),('tulip-red','tulip-plum',('hue',352)),('tulip-ivory','tulip-plum',('tint','fff2dd')),
 ('ranunculus-orange','ranunculus-orange',None),('ranunculus-yellow','ranunculus-orange',('hue',48)),
 ('ranunculus-coral','ranunculus-orange',('hue',10)),
 ('sunflower-gold','sunflower-yellow',None),
 ('aster-violet','daisy-white',None),
 ('hydrangea-white','hydrangea-white',None),('hydrangea-blue','hydrangea-white',('tint','a9c2e8')),
 ('hydrangea-lavender','hydrangea-white',('tint','cdb9e0')),('hydrangea-blush','hydrangea-white',('tint','f4cdd3')),
 ('carnation-coral','carnation-coral',None),('carnation-ivory','carnation-coral',('tint','fff4e4')),
]
out={}
thumbs=[]
for name,src,rc in JOBS:
    im=load(src)
    if rc: im=recolor(im, rc[0], rc[1])
    a=atlas(im, CROPS[src])
    p=os.path.join(AB,name+'.webp')
    a.save(p,'WEBP',quality=86,method=6)
    out[name]=os.path.getsize(p)
    thumbs.append((name,a))
print(json.dumps(out,indent=0))

# ---- foliage sprites (alpha kept)
def sprite(name, src, box, size=192, trim=True):
    im=load(src).crop(box)
    if trim:
        bb=im.getbbox()
        if bb: im=im.crop(bb)
    w,h=im.size; s=size/max(w,h)
    im=im.resize((max(1,int(w*s)),max(1,int(h*s))), Image.LANCZOS)
    im.save(os.path.join(FB,name+'.webp'),'WEBP',quality=88,method=6)
    return im

leaf=sprite('leaf','fig-leaf',(0,0,215,200),192)
acacia=sprite('acacia','acacia',(0,0,264,300),192)
berries=sprite('berries','berries',(59,60,220,300),192)
print('foliage', [os.path.getsize(os.path.join(FB,f)) for f in os.listdir(FB)])

# montage
cols=6; cell=180
rows=(len(thumbs)+cols-1)//cols
sheet=Image.new('RGB',(cols*cell,rows*cell),(250,246,240)); d=ImageDraw.Draw(sheet)
for i,(n,a) in enumerate(thumbs):
    x=(i%cols)*cell; y=(i//cols)*cell
    sheet.paste(a.resize((170,170)),(x+5,y+5))
    d.text((x+6,y+cell-12),n,fill=(30,30,30))
sheet.save('/workspace/finding/tools/atlas-sheet.png')
print('done')
