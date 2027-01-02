import sys,glob; from PIL import Image
ut,b,*F=sys.argv[1:]; b=int(b); I=[Image.open(f).convert('RGB') for f in F]; c=int(sys.argv[2]) ; w=2100//b; I=[i.resize((w-8,int(i.height*(w-8)/i.width))) for i in I]; H=max(i.height for i in I)+8; S=Image.new('RGB',(w*b,H*(-(-len(I)//b))),'white'); [S.paste(i,(k%b*w,k//b*H)) for k,i in enumerate(I)]; S.save(ut,quality=82)
