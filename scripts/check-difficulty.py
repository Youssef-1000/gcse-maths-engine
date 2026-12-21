# Inspect colour distribution in each of the five published difficulty indicators.
from PIL import Image
from urllib.request import urlopen
from io import BytesIO
from collections import Counter

icons = ['9f3fb0_21d8cdb3a522451a96f48f48968dffd1~mv2.png', '9f3fb0_df79ba61810845ada5933dcddc008754~mv2.png', '9f3fb0_c05172193b0747a8930e51270ec53881~mv2.png', '9f3fb0_29ba811645134714b262d362d06da89f~mv2.png', '9f3fb0_9e3be426eb7449089f6694f5cf02e95c~mv2.png']
for name in icons:
    with urlopen("https://static.wixstatic.com/media/"+name, timeout=15) as response:
        im = Image.open(BytesIO(response.read())).convert('RGBA')
    w,h=im.size
    counts = [Counter() for _ in range(5)]
    red = [0]*w
    for y in range(h):
        for x in range(w):
            r,g,b,a=im.getpixel((x,y))
            if a<100: continue
            counts[5*x//w][(r//64,g//64,b//64)]+=1
            if r>g+40 and r>b+40: red[x]+=1
    print('::notice::Indicator',name,w,h, 'red per section', [sum(red[w*i//5:w*(i+1)//5]) for i in range(5)],'predominant colours', [c.most_common(3) for c in counts])
