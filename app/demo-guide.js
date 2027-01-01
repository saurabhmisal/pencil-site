// Orientation only. This never reads notes, runs AI, or changes the workspace.
(() => {
 const params=new URLSearchParams(location.search);
 if(params.get('demo')!=='1'||params.get('guide')!=='day')return;
 const steps=[['Start with one meeting','Open Calendar and choose a meeting. Notice its time and the context attached to it.'],['Choose one follow-up','Open Tasks. Find a next step you could take after that meeting. You can try an edit in this fictional workspace.'],['Make room for the work','Return to Calendar to look for time, then use the daily journal to record what should happen next.']];
 let index=0;
 const panel=document.createElement('aside');panel.className='pencil-day-guide';panel.setAttribute('aria-label','A guided day in Pencil');
 const style=document.createElement('style');style.textContent='.pencil-day-guide{position:fixed;right:20px;bottom:80px;z-index:80;width:min(350px,calc(100vw - 32px));padding:18px;background:#fff9ef;color:#242823;border:1px solid #c8bdb0;border-radius:10px;box-shadow:0 8px 32px #24282320;font:400 15px/1.6 system-ui,sans-serif}.pencil-day-guide h2{font-size:19px;line-height:1.35;margin:7px 0}.pencil-day-guide p{margin:8px 0}.pencil-day-guide small{font-size:13px}.pencil-day-guide nav{display:flex;gap:10px;margin-top:12px}.pencil-day-guide button{font:inherit;min-height:44px;padding:8px 13px;border:1px solid #827568;border-radius:5px;background:#fffdf8;color:#242823;cursor:pointer}.pencil-day-guide button:first-child{background:#242823;color:#fffdf8}.pencil-day-guide button:focus-visible{outline:3px solid #bc4e20;outline-offset:3px}@media(max-width:600px){.pencil-day-guide{right:16px;bottom:88px;padding:14px;max-height:40vh;overflow:auto}}';document.head.append(style);
 function render(){
  panel.replaceChildren();
  const label=document.createElement('small');label.textContent=`GUIDED EXAMPLE · ${index+1} OF 3`;
  const heading=document.createElement('h2');heading.textContent=steps[index][0];heading.tabIndex=-1;
  const body=document.createElement('p');body.textContent=steps[index][1];
  const note=document.createElement('small');note.textContent='Fictional data. AI replies are examples. Changes reset on reload.';
  const actions=document.createElement('nav');actions.setAttribute('aria-label','Guided example controls');
  const next=document.createElement('button');next.type='button';next.textContent=index===2?'Explore on my own':'Next step';next.addEventListener('click',()=>{if(index===2)panel.remove();else{index++;render();panel.querySelector('h2').focus({preventScroll:true});}});
  const close=document.createElement('button');close.type='button';close.textContent='Dismiss';close.addEventListener('click',()=>panel.remove());
  actions.append(next,close);panel.append(label,heading,body,note,actions);
 }
 render();document.body.append(panel);
})();
