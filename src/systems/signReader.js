import { directions } from "./roadGuide.js";

// Post positions come from the roadside placement pass, including any
// offsets used to clear roads, gates, stalls and trees.
export function signLocations(group,origin) {
  const signs=[];
  group.traverse(obj=>{
    if (obj.userData.roadSign) signs.push({x:origin.x+obj.position.x,z:origin.z+obj.position.z});
  });
  return signs;
}

export function signReader({game, player, select, resume, stop}) {
  const panel=document.getElementById("signDialog");
  const list=document.getElementById("signRoutes");
  const closeButton=document.getElementById("signClose");
  const near = (range=3.65) => game.exploration.signs.find(post=>
    (post.x-player.position.x)**2+(post.z-player.position.z)**2<range*range);
  function close(lock=true) {
    if (!panel.open) return;
    panel.close();
    document.body.classList.remove("reading");
    if (lock) resume();
  }
  closeButton.onclick=()=>close();
  panel.addEventListener("cancel",event=>{event.preventDefault();close();});
  function read(post) {
    stop();
    list.replaceChildren();
    const world=game.exploration;
    const routes=directions(world,post);
    routes.forEach((route,i)=>{
      const btn=document.createElement("button");
      const key=document.createElement("kbd"), title=document.createElement("strong");
      const via=document.createElement("small"), metres=document.createElement("span");
      key.textContent=i+1;
      title.textContent=route.label;
      const known=world.discovered.has(route.id) || route.id==="home";
      via.textContent=route.via ? "via "+route.via : known ? "Familiar road" : "Unvisited";
      metres.textContent=Math.round(route.length)+" m";
      btn.append(key,title,via,metres);
      btn.onclick=()=>{close();select(route);};
      list.appendChild(btn);
    });
    document.body.classList.add("reading");
    panel.showModal();
    list.firstElementChild.focus();
    document.exitPointerLock?.();
  }
  function key(event) {
    if (!panel.open) return false;
    if (["Tab","Space","Enter"].includes(event.code)) return true;
    event.preventDefault();
    if (!event.repeat) {
      if (event.code==="Escape" || event.code==="KeyE") close();
      if (/^Digit[1-5]$/.test(event.code)) list.children[Number(event.key)-1]?.click();
    }
    return true;
  }
  return {near,read,key,close,get active(){return panel.open;}};
}
