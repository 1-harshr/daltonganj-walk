import sys
from PIL import Image
n=sys.argv[2:];W=1000;ims=[Image.open(f'shots/{x}.png').convert('RGB') for x in n];h=int(W*ims[0].height/ims[0].width);r=(len(n)+1)//2
o=Image.new('RGB',(W*2,h*r));[o.paste(i.resize((W,h)),((k%2)*W,(k//2)*h)) for k,i in enumerate(ims)];o.save(sys.argv[1],quality=88)
