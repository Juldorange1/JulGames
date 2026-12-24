// trajet du générateur (au quart d'image) → appuis image par image : la vague et le vaisseau sont recalés en continu sur le trajet d'origine
module.exports=(G,l)=>{ const E=l._entrees,X=[],Y=[],V=[],M=[]; G.set(l); G.resetPlayer();
  for(let i=0;i<E.length;i++){ const p=G.player; X.push(p.x); Y.push(p.y); V.push(p.vy); M.push(p.mode); const r=G.physicsStep(!!(E[i]&1),!!(E[i]&2),.25); if(r.dead||r.won) break; }
  const seq=[]; G.set(l); G.resetPlayer(); let h=false,r={},k=0;
  const ou=x=>{ let i=k; while(i<X.length-1&&X[i]<x) i++; return i; };
  for(let f=0;f<E.length/4+400;f++){
    k=ou(G.player.x-1e-6); let q; const a=[0,1,2,3].map(j=>E[k+j]||0);
    const vol=G.player.mode==='ship'; if((vol||G.player.mode==='wave')&&M[k]===G.player.mode){
      const s0=a.reduce((n,e)=>n+(e&1),0), base=s0>2||s0===2&&h, sim=v=>{ const P=G.player; G.player=G.cloneSimPlayer(P); const z=G.simFrame(v,v&&!h), i=ou(G.player.x-1e-6), e=Math.abs(G.player.y-Y[i])+(vol?Math.abs(G.player.vy-V[i])*6:0)+(z.dead?99:0); G.player=P; return e; };
      const e1=sim(base); q=base; if(e1>(vol?0:2.2)&&sim(!base)<e1) q=!base;
    } else q=a.some(e=>e&2)||h&&!!(a[0]&1);
    seq.push(q); r=G.simFrame(q,q&&!h); h=q; if(r.dead||r.won) break; }
  return {seq,ok:!!r.won,c:G.player.x/40}; };
