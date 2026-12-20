"""Makes 3D models of Cilantro's bottles, cans and draught glasses from their own front photos.

The outline in the photo is turned around its middle axis (or given flat sides), and the photo
is laid on the front and back. Writes public/models/cilantro/*.glb and the links in
data/cilantro-maitama.json. Needs Python with numpy and Pillow: python scripts/bottle-models.py
"""
import io,json,os,struct
import numpy as np
from PIL import Image
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
def med(a,k):
  p=np.pad(a,k//2,mode='edge');return np.median(np.lib.stride_tricks.sliding_window_view(p,k),axis=1)
def profile(im,thr=14,crop=None):
  if crop:
    w,h=im.size;im=im.crop((int(crop[0]*w),int(crop[1]*h),int(crop[2]*w),int(crop[3]*h)))
  a=np.asarray(im).astype(float);bg=np.median(np.concatenate([a[:6].reshape(-1,3),a[:,:4].reshape(-1,3)]),axis=0)
  if thr<0:bg=np.median(np.concatenate([a[:,:40],a[:,-40:]],1),axis=1)[:,None,:];thr=-thr
  m=np.abs(a-bg).max(2)>thr
  rows=np.where(m.sum(1)>3)[0];y0,y1=rows[0],rows[-1]+1;a=a[y0:y1];m=m[y0:y1]
  L=np.array([np.argmax(r) if r.any() else -1 for r in m],float);Rr=np.array([len(r)-np.argmax(r[::-1]) if r.any() else -1 for r in m],float)
  ok=L>=0;idx=np.arange(len(L));L=np.interp(idx,idx[ok],L[ok]);Rr=np.interp(idx,idx[ok],Rr[ok])
  ax=np.median((L+Rr)/2);hw=np.minimum(ax-L,Rr-ax);hw=med(np.maximum(hw,2),9)
  q=len(hw);b=int(q*.07);hw[q-b:]=np.minimum(hw[q-b:],np.median(hw[q-2*b:q-b])*1.01)  # no table shadow
  return a,ax,hw
def glb(im,out,height,ratio=1.0,square=0,thr=14,crop=None):
  a,ax,hw=profile(im,thr,crop);H=len(a);s=height/H
  # texture: clean the background next to the edges
  W=int(2*hw.max())+8;tex=np.zeros((H,W,3));c=W/2
  for y in range(H):
    xs=np.clip((np.arange(W)+.5-c),-hw[y]*.95,hw[y]*.95)+ax;tex[y]=a[y,np.clip(xs.astype(int),0,a.shape[1]-1)]
  t=Image.fromarray(tex.astype('uint8'));k=min(1,1024/H);t=t.resize((max(8,int(W*k)),int(H*k)),Image.LANCZOS)
  b=io.BytesIO();t.save(b,'JPEG',quality=86);jpg=b.getvalue()
  # rows: dense where the outline bends
  n=64;d=np.abs(np.gradient(hw))+.05;cum=np.cumsum(d);cum/=cum[-1];cum=.5*cum+.5*np.linspace(0,1,H)
  ys=np.unique(np.interp(np.linspace(0,1,n),cum,np.arange(H)).astype(int));ys[0]=0;ys[-1]=H-1
  seg=40;th=np.linspace(0,2*np.pi,seg+1);P=[];U=[]
  mx=np.percentile(hw,90)
  for y in ys:
    w=hw[y];dep=min(w,ratio*mx);f=np.clip((w/mx-.55)/.35,0,1);e=2+(square-2)*f if square else 2
    cx=np.cos(th);sz=np.sin(th);x=np.sign(cx)*np.abs(cx)**(2/e)*w;z=np.sign(sz)*np.abs(sz)**(2/e)*dep
    P.append(np.stack([x*s,np.full_like(x,(H-1-y)*s),z*s],1))
    side=np.where(th<=np.pi+1e-6,1,-1);U.append(np.stack([.5+side*x*.97/W,np.full_like(x,(y+.5)/H)],1))
  P=np.array(P);U=np.array(U);r=len(ys)
  du=np.empty_like(P);du[:,1:-1]=P[:,2:]-P[:,:-2];du[:,0]=du[:,-1]=P[:,1]-P[:,-2];dv=np.gradient(P,axis=0)
  N=np.cross(du,dv);N/=np.linalg.norm(N,axis=2,keepdims=True)+1e-12
  if (N[:,:,[0,2]]*P[:,:,[0,2]]).sum()<0:N=-N
  I=[]
  for i in range(r-1):
    for j in range(seg):
      p=i*(seg+1)+j;q=p+seg+1;I+=[p,p+1,q,p+1,q+1,q]
  P=P.reshape(-1,3);U=U.reshape(-1,2);N=N.reshape(-1,3);I=np.array(I).reshape(-1,3)
  fn=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);
  if (fn*N[I[:,0]]).sum()<0:I=I[:,::-1]
  PP=[P];NN=[N];UU=[U];II=[I];base=len(P)
  for row,ny in((0,1),(r-1,-1)):
    ring=P[row*(seg+1):(row+1)*(seg+1)];v=U[row*(seg+1)][1]
    PP.append(np.vstack([[0,ring[0,1],0],ring]));NN.append(np.tile([0,ny,0],(seg+2,1)));uv=U[row*(seg+1):(row+1)*(seg+1)];UU.append(np.vstack([[.5,v],uv]))
    f=np.array([[0,j+2,j+1] if ny>0 else [0,j+1,j+2] for j in range(seg)])
    # th grows x->z, so +y faces need the reversed order
    II.append(f+base);base+=seg+2
  P,N,U,I=[np.vstack(q) for q in(PP,NN,UU,II)]
  bufs=[P.astype('<f4').tobytes(),N.astype('<f4').tobytes(),U.astype('<f4').tobytes(),I.astype('<u2').tobytes(),jpg];views=[];o=0;blob=b''
  for i,x in enumerate(bufs):
    v={'buffer':0,'byteOffset':len(blob),'byteLength':len(x)}
    if i<3:v['target']=34962
    if i==3:v['target']=34963
    views.append(v);blob+=x+b'\0'*(-len(x)%4)
  g={'asset':{'version':'2.0'},'scene':0,'scenes':[{'nodes':[0]}],'nodes':[{'mesh':0}],'meshes':[{'primitives':[{'attributes':{'POSITION':0,'NORMAL':1,'TEXCOORD_0':2},'indices':3,'material':0}]}],
   'materials':[{'pbrMetallicRoughness':{'baseColorTexture':{'index':0},'metallicFactor':0,'roughnessFactor':.32}}],'textures':[{'source':0,'sampler':0}],'samplers':[{'magFilter':9729,'minFilter':9987,'wrapS':33071,'wrapT':33071}],'images':[{'bufferView':4,'mimeType':'image/jpeg'}],
   'accessors':[{'bufferView':0,'componentType':5126,'count':len(P),'type':'VEC3','min':P.astype('f4').min(0).tolist(),'max':P.astype('f4').max(0).tolist()},{'bufferView':1,'componentType':5126,'count':len(P),'type':'VEC3'},{'bufferView':2,'componentType':5126,'count':len(P),'type':'VEC2'},{'bufferView':3,'componentType':5123,'count':I.size,'type':'SCALAR'}],'bufferViews':views,'buffers':[{'byteLength':len(blob)}]}
  j=json.dumps(g,separators=(',',':')).encode();j+=b' '*(-len(j)%4)
  open(out,'wb').write(struct.pack('<4sII',b'glTF',2,28+len(j)+len(blob))+struct.pack('<I4s',len(j),b'JSON')+j+struct.pack('<I4s',len(blob),b'BIN\0')+blob)
  return hw,H,W

a=json.load(open(R+'data/cilantro-maitama.json',encoding='utf8'))
n=lambda x:int(x['id'][-4:])
# real heights in metres
H=lambda x:{'Beer':.23,'Beer Draught':.2}.get(x['category'],.30)
# depth compared with width, for bottles that aren't round
flat={1219:.6,1230:.5,1231:.6,1233:.45,1234:.55,1235:.6,1252:.5,1253:1,1244:.75,1245:.75,1224:.65,1225:.65,1226:.65,1250:1,1255:1,1239:1,1238:1}
# bottles with corners
sq={1220:1,1221:1,1222:1,1229:1,1228:1,1252:.5,1253:1,1237:.7,1246:.8,1247:.8,1216:1}
# only part of the photo: boxes beside the bottle, reflections under it
crop={1245:(0,0,1,.872),1232:(0,0,1,.88),1225:(0,0,1,.895),1212:(.53,0,1,1),1214:(.54,0,1,1),1217:(.53,0,1,1),1218:(.53,0,1,1)}
jobs=[]
for x in a:
  i=n(x)
  if 1164<=i<=1264 or i in(1147,1148):
    jobs.append((x['photo'].split('/')[-1][:-5],x['photo'],.135 if i==1147 else .23 if i==1148 else H(x),flat.get(i,sq.get(i,1)),5 if i in sq else 3 if i in flat and flat[i]<1 else 0,crop.get(i)))
for v in next(x for x in a if n(x)==1145)['variants']+next(x for x in a if n(x)==1147)['variants']:
  nm=v['photo'].split('/')[-1][:-5]
  if not any(j[0]==nm for j in jobs):jobs.append((nm,v['photo'],.135 if 'red-bull' in nm else .24 if nm.split('--')[1] in('pepsi','7up','mirinda','teem','dew') else .12,1,0,None))
# how far a pixel must differ from the background (below 0: background varies by row)
THR={'jw-blue-label':-45,'carbonated-drinks--mirinda':5,'don-julio-blanco':30,'ksara-blanc-de-blanc':40,'heineken':60,'heineken-draught':22}
os.makedirs(R+'public/models/cilantro',exist_ok=True);url={};total=0
for nm,ph,h,ra,s,cr in jobs:
  u=f'/models/cilantro/{nm}.glb'
  glb(Image.open(R+'public'+ph).convert('RGB'),R+'public'+u,h,ra,s,thr=THR.get(nm,14),crop=cr);url[ph]=u;total+=os.path.getsize(R+'public'+u)
for x in a:
  if x['photo'] in url:x['glb']=url[x['photo']]
  for v in x.get('variants') or []:
    if v.get('photo') in url:v['glb']=url[v['photo']]
  if 'glb' not in x:
    g=next((v['glb'] for v in x.get('variants') or [] if 'glb' in v),None)
    if g:x['glb']=g
open(R+'data/cilantro-maitama.json','w',encoding='utf8',newline='\n').write('[\n'+',\n'.join('  '+json.dumps(x,ensure_ascii=False) for x in a)+'\n]\n')
print(len(jobs),'models',round(total/1e6,1),'MB;',sum('glb' in x for x in a),'items with 3D')
