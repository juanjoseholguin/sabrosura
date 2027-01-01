# python pelo.py entrada.glb salida.glb : recomprime solo las imágenes de pelo (bordes con transparencia), con las mismas medidas
import json,struct,io,sys
from PIL import Image
b=open(sys.argv[1],'rb').read();n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);o=28+n;im={i['bufferView']:i for i in j['images']};out=bytearray()
for k,v in enumerate(j['bufferViews']):
    d=b[o+v.get('byteOffset',0):][:v['byteLength']]
    if k in im and len(d)>40000:
        I=Image.open(io.BytesIO(d))
        if I.mode=='RGBA':
            q=io.BytesIO();I.save(q,'webp',quality=80,alpha_quality=60,method=6)
            if q.tell()<len(d)*.85:print(im[k]['name'],len(d)//1024,'->',q.tell()//1024,end=' ');d=q.getvalue()
    while len(out)%4:out+=b'\0'
    v['byteOffset']=len(out);v['byteLength']=len(d);out+=d
while len(out)%4:out+=b'\0'
j['buffers'][0]['byteLength']=len(out);J=json.dumps(j,separators=(',',':')).encode();J+=b' '*(-len(J)%4)
open(sys.argv[2],'wb').write(b'glTF'+struct.pack('<III',2,28+len(J)+len(out),len(J))+b'JSON'+J+struct.pack('<I',len(out))+b'BIN\0'+bytes(out))
