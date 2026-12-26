import{i as e}from"./rolldown-runtime-9C0vUP4u.js";import{$u as t,GU as n,Rz as r,UU as i,WU as a,XU as o,YU as s,_j as c,a as l,hd as u,iA as d,jo as f,pj as p,pt as m,r as h,ru as g,ut as _}from"./ownerWindow-CtjO17Ty.js";import{r as v}from"./filePreview-DAUFvo07.js";var y=r(),b=e(s(),1),x=e(o(),1),S=`flex h-10 min-h-10 shrink-0 items-center gap-2 border-b border-border/60 bg-background px-3 in-data-[preview-panel-mode=inline]:mb-3 in-data-[preview-panel-mode=inline]:h-7 in-data-[preview-panel-mode=inline]:min-h-7 in-data-[preview-panel-mode=inline]:border-b-transparent`,C=`data-file-link-reveal`,w=`
  ${l}

  diffs-container {
    --diffs-bg: var(--code-background, var(--background)) !important;
    --diffs-light-bg: var(--code-background, var(--background)) !important;
    --diffs-dark-bg: var(--code-background, var(--background)) !important;
    background-color: var(--code-background, var(--background)) !important;
    color: var(--code-foreground, var(--foreground)) !important;
  }

  /* Tint through --diffs-line-bg, not background-color. The editor paints row
     tints on a layer below its text selection; a background on the row itself
     covers the selection and makes selected text on this line invisible. */
  [${C}][data-line] {
    --diffs-line-bg: light-dark(
      color-mix(
        in lab,
        var(--diffs-computed-diff-line-bg) 82%,
        var(--diffs-bg-selection-override, var(--diffs-selection-base))
      ),
      color-mix(
        in lab,
        var(--diffs-computed-diff-line-bg) 75%,
        var(--diffs-bg-selection-override, var(--diffs-selection-base))
      )
    ) !important;
  }

  [${C}][data-column-number] {
    background-color: light-dark(
      color-mix(
        in lab,
        var(--diffs-computed-diff-line-bg) 75%,
        var(--diffs-bg-selection-number-override, var(--diffs-selection-base))
      ),
      color-mix(
        in lab,
        var(--diffs-computed-diff-line-bg) 60%,
        var(--diffs-bg-selection-number-override, var(--diffs-selection-base))
      )
    ) !important;
    color: var(--diffs-selection-number-fg) !important;
  }
`;function T(e){let t=(0,y.c)(11),n=e.pressed,r=e.disabled??!1,i=r&&e.focusableWhenDisabled===!0,a;t[0]!==r||t[1]!==i||t[2]!==n||t[3]!==e.children||t[4]!==e.disabled||t[5]!==e.label||t[6]!==e.onPress?(a=n===void 0?(0,x.jsx)(u,{type:`button`,className:`shrink-0`,disabled:r&&!i,"aria-disabled":i||void 0,onClick:i?void 0:e.onPress,"aria-label":e.label,variant:`ghost`,size:`icon-sm`,children:e.children}):(0,x.jsx)(_,{className:`shrink-0`,pressed:n,disabled:e.disabled??!1,onPressedChange:e.onPress,"aria-label":e.label,variant:`ghost`,size:`sm`,children:e.children}),t[0]=r,t[1]=i,t[2]=n,t[3]=e.children,t[4]=e.disabled,t[5]=e.label,t[6]=e.onPress,t[7]=a):a=t[7];let o;return t[8]!==e.label||t[9]!==a?(o=(0,x.jsx)(g,{render:a,label:e.label}),t[8]=e.label,t[9]=a,t[10]=o):o=t[10],o}function E(e){let t=(0,y.c)(2),n;return t[0]===e.children?n=t[1]:(n=(0,x.jsx)(`div`,{role:`status`,className:`shrink-0 border-b border-warning/20 bg-warning-surface px-3 py-1.5 text-2xs text-warning-foreground`,children:e.children}),t[0]=e.children,t[1]=n),n}function D(e){let n=(0,y.c)(8),r=a(),i;n[0]===r?i=n[1]:(i=r({$_hash:`ae5369a4ed8ad286`,$_tree:`Loading file`}),n[0]=r,n[1]=i);let o;n[2]===e.className?o=n[3]:(o=f(`flex min-h-0 flex-1 items-center justify-center text-muted-foreground`,e.className),n[2]=e.className,n[3]=o);let s;n[4]===Symbol.for(`react.memo_cache_sentinel`)?(s=(0,x.jsx)(t,{size:`lg`}),n[4]=s):s=n[4];let c;return n[5]!==i||n[6]!==o?(c=(0,x.jsx)(`div`,{role:`status`,"aria-label":i,className:o,children:s}),n[5]=i,n[6]=o,n[7]=c):c=n[7],c}function O(e){let t=(0,y.c)(8),{src:n,sizeBytes:r}=e,a=i(),o=m(),[s,c]=(0,b.useState)(),l,u;t[0]!==r||t[1]!==n?(l=()=>{if((r??0)>0||!n)return;let e=new AbortController;return v(n,e.signal).then(t=>{e.signal.aborted||c(t)}),()=>e.abort()},u=[n,r],t[0]=r,t[1]=n,t[2]=l,t[3]=u):(l=t[2],u=t[3]),(0,b.useEffect)(l,u);let f=(r||s)??0,p;return t[4]!==o||t[5]!==a||t[6]!==f?(p=f>0?(0,x.jsx)(`p`,{className:`text-muted-foreground tabular-nums`,children:d(f,a,o)}):null,t[4]=o,t[5]=a,t[6]=f,t[7]=p):p=t[7],p}function k(e){let t=(0,y.c)(15),r=e.onLoadAnyway??e.onRetry,i;t[0]===e.message?i=t[1]:(i=(0,x.jsx)(`p`,{className:`text-destructive`,children:e.message}),t[0]=e.message,t[1]=i);let a;t[2]!==e.downloadSize||t[3]!==e.onLoadAnyway?(a=e.onLoadAnyway&&e.downloadSize?(0,x.jsx)(O,{...e.downloadSize},e.downloadSize.src):null,t[2]=e.downloadSize,t[3]=e.onLoadAnyway,t[4]=a):a=t[4];let o;t[5]!==i||t[6]!==a?(o=(0,x.jsxs)(`div`,{className:`space-y-1`,children:[i,a]}),t[5]=i,t[6]=a,t[7]=o):o=t[7];let s;t[8]!==r||t[9]!==e.actions||t[10]!==e.onLoadAnyway?(s=r||e.actions?(0,x.jsxs)(`div`,{className:`flex items-center gap-1`,children:[r?(0,x.jsx)(u,{type:`button`,size:`xs`,variant:`outline`,onClick:r,children:e.onLoadAnyway?(0,x.jsx)(n,{_hash:`e94ce5cca0d498b3`,children:`Load anyway`}):(0,x.jsx)(n,{_hash:`be1da3273ffdb5bd`,children:`Try again`})}):null,e.actions]}):null,t[8]=r,t[9]=e.actions,t[10]=e.onLoadAnyway,t[11]=s):s=t[11];let c;return t[12]!==o||t[13]!==s?(c=(0,x.jsxs)(`div`,{role:`alert`,className:`flex min-h-0 flex-1 flex-col items-center justify-center gap-3 px-6 text-center text-xs leading-relaxed`,children:[o,s]}),t[12]=o,t[13]=s,t[14]=c):c=t[14],c}function A(e){return e.defaultPrevented||e.nativeEvent.isComposing?!1:(p(navigator.platform)?e.metaKey&&!e.ctrlKey:e.ctrlKey&&!e.metaKey)&&!e.shiftKey&&!e.altKey&&c(e).has(`a`)&&h(e.target)&&e.currentTarget.contains(e.target)}function j(e){let t=e.nativeEvent.composedPath()[0];!A(e)||t&&h(t)&&t.matches(`input, textarea`)||(e.preventDefault(),e.currentTarget.ownerDocument.getSelection()?.selectAllChildren(e.currentTarget))}export{k as a,A as c,T as i,j as l,w as n,D as o,S as r,E as s,C as t};
//# sourceMappingURL=fileSurfaceChrome-BobUJfdG.js.map