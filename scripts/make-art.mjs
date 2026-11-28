// Erzeugt Icon- und Splash-Quellbilder (Pixel-Art) für @capacitor/assets und die Web-App.
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
import { writeFileSync } from "node:fs";
const root = new URL("..", import.meta.url).pathname;
const page = await (await chromium.launch()).newPage();
await page.setContent(`<canvas id=c></canvas><script>
function drawDog(ctx,x,y,coat,jk,fr){
  const P=(a,b,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x+a,y+b,w,h)};
  P(-15,-8,3,1,coat);P(-16,-7,1,2,coat);
  P(-12,-9,11,3,coat);P(-4,-10,4,5,coat);P(-12,-8,3,3,coat);
  P(-10,-9,6,3,jk);
  P(-1,-12,2,3,coat);P(0,-14,4,2,coat);P(4,-13,2,1,coat);P(0,-15,1,1,coat);P(2,-14,1,1,"#000");
  const L=(pts)=>pts.forEach(p=>P(p[0],p[1],1,1,coat));
  L([[0,-5],[1,-4],[2,-3],[3,-2],[-2,-5],[-1,-4],[0,-3],[1,-2],[-12,-6],[-13,-5],[-14,-4],[-15,-3],[-11,-6],[-12,-5],[-13,-4],[-13,-3]]);
}
function dither(ctx,w,h){for(let y=0;y<h;y++)for(let x=0;x<w;x++){ctx.fillStyle=(x+y)%2?"#7a7a7a":"#8c8c8c";ctx.fillRect(x,y,1,1)}}
function make(kind){
  const N=32, c=document.createElement("canvas"); c.width=c.height=N; const g=c.getContext("2d");
  if(kind!=="fg") dither(g,N,N);
  if(kind==="full"){ // Fenster mit Titelleiste im 80er-Desktop-Stil
    g.fillStyle="#000";g.fillRect(4,4,26,26);
    g.fillStyle="#fff";g.fillRect(3,3,26,26);
    g.fillStyle="#000";g.fillRect(3,3,26,1);g.fillRect(3,28,26,1);g.fillRect(3,3,1,26);g.fillRect(28,3,1,26);
    g.fillRect(4,5,24,1);g.fillRect(4,7,24,1);g.fillRect(3,8,26,1);
    g.fillStyle="#fff";g.fillRect(6,4,4,4);g.fillStyle="#000";g.fillRect(6,4,4,1);g.fillRect(6,7,4,1);g.fillRect(6,4,1,4);g.fillRect(9,4,1,4);
    g.fillStyle="#c8995a";g.fillRect(4,23,24,5);
    g.fillStyle="#f4f4f4";g.fillRect(4,22,24,1);
    drawDog(g,22,25,"#8d8f96","#e02020");
  }
  if(kind==="fg"){ g.fillStyle="#c8995a";g.fillRect(6,21,20,3); drawDog(g,21,23,"#8d8f96","#e02020"); }
  const out=document.getElementById("c"); out.width=out.height=1024; const o=out.getContext("2d"); o.imageSmoothingEnabled=false;
  o.drawImage(c,0,0,1024,1024); return out.toDataURL("image/png");
}
function splash(){
  const W=86,H=86,c=document.createElement("canvas");c.width=W;c.height=H;const g=c.getContext("2d");
  dither(g,W,H);
  g.fillStyle="#000";g.fillRect(24,31,40,23);g.fillStyle="#fff";g.fillRect(23,30,40,23);
  g.fillStyle="#000";g.fillRect(23,30,40,1);g.fillRect(23,52,40,1);g.fillRect(23,30,1,23);g.fillRect(62,30,1,23);
  g.fillStyle="#c8995a";g.fillRect(24,47,38,5); drawDog(g,49,49,"#8d8f96","#e02020");
  const out=document.getElementById("c");out.width=out.height=2732;const o=out.getContext("2d");o.imageSmoothingEnabled=false;
  o.drawImage(c,0,0,2752,2752); return out.toDataURL("image/png");
}
</script>`);
const save=(f,d)=>writeFileSync(f,Buffer.from(d.split(",")[1],"base64"));
save(root+"assets/icon-only.png", await page.evaluate(()=>make("full")));
save(root+"assets/icon-foreground.png", await page.evaluate(()=>make("fg")));
save(root+"assets/icon-background.png", await page.evaluate(()=>make("bg")));
const sp=await page.evaluate(()=>splash());
save(root+"assets/splash.png", sp); save(root+"assets/splash-dark.png", sp);
process.exit(0);
