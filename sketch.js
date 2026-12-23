
// WORM LUNG V4.2.2 EXHIBITION — presentation-only extension for the 8000 × 2454 LED wall
// Paste this entire file into sketch.js in the p5.js Web Editor.
// Bounded line budget, independent staged appendage development, Independent axial/radial growth, regional anatomy and seeded developmental noise.
const EC_R = 21, EC_A = 48, EC_N = EC_R * EC_A;
let ecSensitivity;
let ecSeed = 1847, ecRand, ecDay, ecTemp, ecWeather, ecHeat, ecCold;
let ecGrowth, ecScratch, ecSites, ecEvents, ecDroplets;
let ecAuto, ecManual, ecRate, ecStatus, ecPauseButton, ecPanel;
let ecMode = "paused", ecStartDay = 0, ecTargetDay = 0;
let ecTimer, ecAgeLabel, ecTempLabel, ecManualLabel, ecProgressLabel, ecProgressBar, ecRateLabel;
let ecGroups = new Map();
let ecMorph, ecMorphFrames, ecMorphLabel;
let ecClimateState, ecImprint, ecClimateLabel;
const EC_DEV_WEIGHTS={inherited:0.30,imprint:0.30,ongoing:0.25,noise:0.15};
let ecAnatomy, ecAnatomyLabel, ecAppendLines=0;
let ecCircular, ecCircularLabel, ecCircularLines=0;
const EC_CIRCULAR_BUDGET=432, EC_CIRCULAR_SLOTS=6, EC_CIRCULAR_PER_SITE=72;
const EC_CIRCULAR_FORMS=['bulge','cluster','membrane','crown'];
const EC_ROUND_EXPOSURE_GATE=20, EC_ROUND_EXPOSURE_MAX=90, EC_ROUND_DAMAGE_MAX=180;
const EC_ROUND_DAMAGE_COLOR=[223,255,0], EC_HEAT_SAND=[194,178,128];
const EC_APPEND_BUDGET=1440, EC_APPEND_RESERVE=36, EC_APPEND_SLOTS=Math.floor(EC_APPEND_BUDGET/EC_APPEND_RESERVE);
// Presentation is independent of development. No anatomy-dependent zoom.
let ecViewScale=0.55, ecMotionTime=0;
let ecZoomControl, ecPanXControl, ecPanYControl, ecViewLabel, ecPerfLabel;
let ecSeedInput, ecSeedLabel, ecSeedMessage, ecCanvas, ecPresentation=false;
let ecLineCount=0, ecMeasuredFPS=0;
const EC_DEFAULT_VIEW={zoom:55,x:0,y:0,thickness:100};
// Fixed buffers are independent of the CSS display size and of creature development.
const EC_EXHIBITION_SIZES={preview:[2000,614],half:[4000,1227],native:[8000,2454]};
const EC_EXHIBITION_HEIGHT=614;
let ecResolutionMode='preview', ecResolutionControl, ecResolutionLabel, ecThicknessControl;
let ecFullscreenOwned=false, ecFullscreenPending=false, ecContextLost=false;
const ecLimit = (v, a, b) => Math.max(a, Math.min(b, v));
function ecRandom() {
  ecRand = (Math.imul(1664525, ecRand) + 1013904223) >>> 0;
  return ecRand / 4294967296;
}
function ecReset(s) {
  ecSeed = s >>> 0; ecRand = ecSeed;
  ecDay = 0; ecTemp = 25; ecWeather = 0; ecEvents = 0;
  ecMode = "paused"; ecStartDay = 0; ecTargetDay = 0;
  ecHeat = new Float64Array(EC_N); ecCold = new Float64Array(EC_N);
  ecGrowth = new Float64Array(EC_N); ecScratch = new Float64Array(EC_N);
  ecSites = []; ecDroplets=[];
  ecSensitivity = new Float64Array(EC_N);
  for(let z=0;z<EC_R;z++) {
    for(let a=0;a<EC_A;a++) {
      const patch=Math.max(0,Math.sin(a*0.26+z*0.43+ecSeed%31)*Math.cos(z*0.23-a*0.13));
      ecSensitivity[z*EC_A+a]=0.10+1.5*patch*patch;
    }
  }
  ecMorph=ecMorphNew(ecSeed);
  ecClimateState=ecClimateNew(ecSeed); ecImprint=ecImprintNew();
  ecAnatomy=ecAnatomyNew(ecSeed); ecAppendLines=0;
  ecCircular=ecCircularNew(ecSeed); ecCircularLines=0;
  ecMotionTime=0; ecLineCount=0; ecMeasuredFPS=0;
  noiseSeed(ecSeed);
  if (ecPauseButton) ecPauseButton.html('Resume aging');
  if(ecSeedInput) {ecSeedInput.value(String(ecSeed));}
  if(ecSeedMessage) {ecSeedMessage.html('');}
}
function setup() {
  document.body.style.margin='0';
  document.body.style.background='#000';
  document.body.style.overflowX='hidden';
  pixelDensity(1);
  const ecSize=ecCanvasSize();
  ecCanvas=createCanvas(ecSize[0],ecSize[1],WEBGL);
  ecCanvas=createCanvas(ecSize[0],ecSize[1],WEBGL);
pixelDensity(1);
  ecCanvas.style('display','block');
  ecCanvas.elt.addEventListener('webglcontextlost',ecEvent=>{
    ecEvent.preventDefault(); ecContextLost=true;
    if(ecPresentation) {ecLeavePresentation();}
    ecResolutionMessage('WebGL context lost. Save state before reloading the sketch.');
  });
  ecCanvas.elt.addEventListener('webglcontextrestored',()=>{
    ecContextLost=true;
    ecResolutionMessage('WebGL context restored by browser. Save state and reload for reliable rendering.');
  });
  document.addEventListener('fullscreenchange',ecFullscreenChanged);
  frameRate(30);
  ecPanel = createDiv();
  ecPanel.style('width','100%');
  ecPanel.style('background','#171717');
  ecPanel.style('color','#eeeeee');
  ecPanel.style('font-family','Arial, sans-serif');
  ecPanel.style('padding','16px');
  ecPanel.style('box-sizing','border-box');
  createDiv('WORM LUNG / VERSION 4.2.2 — EXHIBITION').parent(ecPanel);
  ecSeedLabel=createDiv('').parent(ecPanel);
  ecSeedLabel.style('font-size','18px'); ecSeedLabel.style('margin','6px 0');
  ecSeedInput=createInput(String(ecSeed),'text').parent(ecPanel);
  ecSeedInput.style('width','145px'); ecSeedInput.elt.inputMode='numeric';
  ecSeedInput.elt.setAttribute('aria-label','Creature seed, 0 to 4294967295');
  ecButton('Start seed',ecApplySeed);
  ecButton('Copy seed',ecCopySeed);
  ecSeedMessage=createDiv('').parent(ecPanel);
  ecSeedMessage.style('font-size','12px');
  ecSeedInput.elt.addEventListener('keydown',ecEvent=>{
    if(ecEvent.key==='Enter') {ecEvent.preventDefault(); ecApplySeed();}
  });
  ecAgeLabel = createDiv('').parent(ecPanel);
  ecAgeLabel.style('font-size','28px');
  ecTempLabel = createDiv('').parent(ecPanel);
  ecTempLabel.style('font-size','22px');
  ecPauseButton = ecButton('Resume aging', ecToggle);
  ecButton('+1 year', () => ecAdvance(365));
  ecButton('+5 years', () => ecAdvance(1825));
  ecButton('Stop advance', () => {
    ecMode='paused'; ecTargetDay=ecDay; ecStartDay=ecDay; ecRefresh();
  });
  createElement('br').parent(ecPanel);
  createSpan('Continuous aging: ').parent(ecPanel);
  ecRate = createSlider(1, 90, 30, 1).parent(ecPanel);
  ecRateLabel = createSpan('').parent(ecPanel);
  ecRate.input(ecRefresh);
  ecProgressLabel = createDiv('').parent(ecPanel);
  ecProgressBar = createElement('progress').parent(ecPanel);
  ecProgressBar.elt.max=1; ecProgressBar.style('width','100%');
  createElement('br').parent(ecPanel);
  ecAuto = createCheckbox('Synthetic climate', true).parent(ecPanel);
  createElement('br').parent(ecPanel);
  ecManualLabel = createDiv('').parent(ecPanel);
  ecManual = createSlider(-5,55,25,1).parent(ecPanel);
  ecManual.style('width','100%');
  const ecGradient = createDiv('').parent(ecPanel);
  ecGradient.style('height','8px');
  ecGradient.style('background','linear-gradient(to right,#7823e6,#236eff 16.67%,#23f078 33.33%,#ff1493 41.67%,#ff1493 58.33%,#ff2d23 66.67%,#ff870a 83.33%,#c2b280)');
  createDiv('−5°C (cold)  /  25°C (optimal)  /  55°C (hot)').parent(ecPanel);
  ecManual.input(ecRefresh); ecAuto.changed(ecRefresh);
  ecButton('Restart', () => {ecReset(ecSeed); ecRefresh();});
  ecButton('New creature', () => {ecReset(Math.floor(Math.random()*4294967296)); ecRefresh();});
  ecButton('Compare seeds', () => {ecReset(ecSeed===1847?72621:1847); ecRefresh();});
  createElement('hr').parent(ecPanel);
  createDiv('MANUAL VIEW — no automatic framing').parent(ecPanel);
  ecViewLabel=createDiv('').parent(ecPanel);
  ecZoomControl=ecViewSlider('Zoom',10,180,EC_DEFAULT_VIEW.zoom);
  ecPanXControl=ecViewSlider('Horizontal position',-100,100,0);
  ecPanYControl=ecViewSlider('Vertical position',-100,100,0);
  ecThicknessControl=ecViewSlider('Line thickness (%)',25,400,100);
  ecButton('Reset view',()=>{ecSetView(EC_DEFAULT_VIEW);});
  createElement('br').parent(ecPanel);
  createSpan('Render resolution: ').parent(ecPanel);
  ecResolutionControl=createSelect().parent(ecPanel);
  ecResolutionControl.option('Preview — 2000 × 614','preview');
  ecResolutionControl.option('Half — 4000 × 1227','half');
  ecResolutionControl.option('Full / native — 8000 × 2454','native');
  ecResolutionControl.option('Adaptive — original window sizing','adaptive');
  ecResolutionControl.selected(ecResolutionMode);
  ecResolutionControl.elt.setAttribute('aria-label','Render resolution');
  ecResolutionControl.changed(()=>{ecChangeResolution(ecResolutionControl.value());});
  ecResolutionLabel=createDiv('').parent(ecPanel);
  ecResolutionLabel.style('font-size','12px');
  ecButton('Presentation (F / Esc to exit)',ecTogglePresentation);
  ecPerfLabel=createDiv('').parent(ecPanel);
  ecPerfLabel.style('margin','8px 0');
  ecButton('Save state', ecSave);
  createFileInput(ecLoad).parent(ecPanel);
  ecStatus=createDiv('').parent(ecPanel);
  ecMorphLabel=createDiv('').parent(ecPanel);
  ecMorphLabel.style('margin','6px 0');
  ecClimateLabel=createDiv('').parent(ecPanel); ecClimateLabel.style('margin','6px 0');
  ecAnatomyLabel=createDiv('').parent(ecPanel); ecAnatomyLabel.style('margin','6px 0');
  ecCircularLabel=createDiv('').parent(ecPanel); ecCircularLabel.style('margin','6px 0');
  ecReset(ecSeed); ecChangeResolution(ecResolutionMode); ecRefresh();
  clearTimeout(ecTimer);
  ecTimer=setTimeout(ecTick, 30);
}
function ecButton(txt, action) {
  const b=createButton(txt).parent(ecPanel);
  b.style('margin','4px'); b.style('padding','7px');
  b.elt.addEventListener('click', action);
  return b;
}
function ecCanvasSize(ecModeValue=ecResolutionMode) {
  if(ecModeValue!=='adaptive') {return EC_EXHIBITION_SIZES[ecModeValue];}
  const ecW=Math.max(1,Math.floor(document.documentElement.clientWidth||windowWidth));
  const ecH=Math.max(1,Math.floor(window.innerHeight||windowHeight));
  return [ecW,ecPresentation?ecH:Math.min(ecH,Math.max(260,Math.floor(ecH*0.76)))];
}
function ecResolutionMessage(ecText) {
  if(ecResolutionLabel) {ecResolutionLabel.elt.textContent=ecText;}
}
function ecBufferMatches(ecW,ecH) {
  const ecGL=drawingContext;
  return !ecGL.isContextLost()&&width===ecW&&height===ecH&&ecCanvas.elt.width===ecW&&ecCanvas.elt.height===ecH&&ecGL.drawingBufferWidth===ecW&&ecGL.drawingBufferHeight===ecH;
}
function ecCheckBufferSize(ecW,ecH) {
  const ecGL=drawingContext;
  if(ecContextLost||ecGL.isContextLost()) {throw Error('WebGL context unavailable');}
  const ecViewport=ecGL.getParameter(ecGL.MAX_VIEWPORT_DIMS);
  const ecMax=Math.min(ecGL.getParameter(ecGL.MAX_RENDERBUFFER_SIZE),ecGL.getParameter(ecGL.MAX_TEXTURE_SIZE));
  if(ecW>ecMax||ecH>ecMax||ecW>ecViewport[0]||ecH>ecViewport[1]) {
    throw Error(`WebGL size limit: ${Math.min(ecMax,ecViewport[0])} × ${Math.min(ecMax,ecViewport[1])}`);
  }
}
function ecFitCanvas() {
  const ecW=Math.max(1,document.documentElement.clientWidth||window.innerWidth);
  const ecH=Math.max(1,window.innerHeight||windowHeight);
  const ecFit=Math.min(ecW/width,(ecPresentation?ecH:Math.max(1,Math.floor(ecH*0.76)))/height);
  const ecStyle=ecCanvas.elt.style;
  ecStyle.width=`${width*ecFit}px`; ecStyle.height=`${height*ecFit}px`;
  ecStyle.display='block'; ecStyle.maxWidth='none'; ecStyle.maxHeight='none';
  ecStyle.margin='0 auto';
  ecStyle.position=ecPresentation?'fixed':'static';
  ecStyle.left=ecPresentation?'50%':''; ecStyle.top=ecPresentation?'50%':'';
  ecStyle.transform=ecPresentation?'translate(-50%, -50%)':'';
  ecStyle.zIndex=ecPresentation?'1000':'';
  ecStyle.cursor=ecPresentation?'none':'';
}
function ecChangeResolution(ecNextMode) {
  if(ecNextMode!=='adaptive'&&!Object.prototype.hasOwnProperty.call(EC_EXHIBITION_SIZES,ecNextMode)) {return false;}
  const ecOldMode=ecResolutionMode,ecOldW=width,ecOldH=height;
  const [ecW,ecH]=ecCanvasSize(ecNextMode);
  try {
    ecCheckBufferSize(ecW,ecH);
    if(!ecBufferMatches(ecW,ecH)) {resizeCanvas(ecW,ecH,true);ecMeasuredFPS=0;}
    if(!ecBufferMatches(ecW,ecH)) {throw Error('Browser did not allocate the requested drawing buffer');}
    ecResolutionMode=ecNextMode;
    if(ecResolutionControl) {ecResolutionControl.selected(ecResolutionMode);}
    ecFitCanvas();
    ecResolutionMessage(`Active drawing buffer: ${ecW} × ${ecH}. Browser preview is proportionally scaled.`);
    return true;
  } catch(ecError) {
    ecResolutionMode=ecOldMode;
    let ecRecovered=false;
    if(!ecContextLost&&!drawingContext.isContextLost()) {
      try {
        if(!ecBufferMatches(ecOldW,ecOldH)) {resizeCanvas(ecOldW,ecOldH,true);ecMeasuredFPS=0;}
        ecRecovered=ecBufferMatches(ecOldW,ecOldH);
        if(!ecRecovered) {
          const [ecPW,ecPH]=EC_EXHIBITION_SIZES.preview;
          ecCheckBufferSize(ecPW,ecPH);resizeCanvas(ecPW,ecPH,true);
          ecRecovered=ecBufferMatches(ecPW,ecPH);
          if(ecRecovered) {ecResolutionMode='preview';}
        }
      } catch(ecRestoreError) {console.warn(ecRestoreError);}
    }
    if(ecResolutionControl) {ecResolutionControl.selected(ecResolutionMode);}
    ecFitCanvas();
    ecResolutionMessage(`Cannot use ${ecW} × ${ecH}: ${ecError.message}. ${ecRecovered?'Retained '+width+' × '+height+'. Try a lower preset.':'Save state and reload at Preview.'}`);
    return false;
  }
}
function windowResized() {
  if(!ecCanvas) {return;}
  if(ecResolutionMode==='adaptive'&&!ecContextLost) {ecChangeResolution('adaptive');}
  else {ecFitCanvas();}
}
// Same 3D camera and logical viewport at every fixed resolution. Unlike stretching
// a canvas, this projects the original geometry directly into the selected buffer.
function ecApplyExhibitionCamera() {
  if(ecResolutionMode==='adaptive') {camera();perspective();return;}
  camera(0,0,800,0,0,0,0,1,0);
  perspective(2*Math.atan(EC_EXHIBITION_HEIGHT/1600),width/height,80,8000);
}
function ecViewSlider(ecText,ecMin,ecMax,ecInitial) {
  const ecRow=createDiv('').parent(ecPanel);
  const ecCaption=createSpan(ecText+' ').parent(ecRow);
  ecCaption.style('display','inline-block'); ecCaption.style('min-width','140px');
  const ecControl=createSlider(ecMin,ecMax,ecInitial,1).parent(ecRow);
  ecControl.style('width','min(300px, 50%)');
  ecControl.elt.setAttribute('aria-label',ecText);
  ecControl.input(ecUpdateViewLabel);
  return ecControl;
}
function ecGetView() {
  return {zoom:Number(ecZoomControl.value()),x:Number(ecPanXControl.value()),y:Number(ecPanYControl.value()),thickness:Number(ecThicknessControl.value())};
}
function ecUpdateViewLabel() {
  if(!ecZoomControl||!ecPanXControl||!ecPanYControl||!ecThicknessControl) {return;}
  const ecV=ecGetView();
  ecViewLabel.html(`Zoom: ${ecV.zoom}% | X: ${ecV.x}% | Y: ${ecV.y}% | Line thickness: ${(ecV.thickness/100).toFixed(2)}×`);
}
function ecSetView(ecV) {
  ecZoomControl.value(ecLimit(ecV.zoom,10,180));
  ecPanXControl.value(ecLimit(ecV.x,-100,100));
  ecPanYControl.value(ecLimit(ecV.y,-100,100));
  ecThicknessControl.value(ecLimit(Number.isFinite(ecV.thickness)?ecV.thickness:100,25,400));
  ecUpdateViewLabel();
}
function ecSetPresentation(ecOn) {
  ecPresentation=ecOn;
  if(document.activeElement) {document.activeElement.blur();}
  if(ecOn) {ecPanel.hide();}
  else {ecPanel.show();}
  document.body.style.overflowY=ecOn?'hidden':'auto';
  document.documentElement.style.overflow=ecOn?'hidden':'';
  windowResized(); window.scrollTo(0,0);
}
function ecLeavePresentation() {
  ecSetPresentation(false);
  if(ecFullscreenOwned&&document.fullscreenElement&&document.exitFullscreen) {
    document.exitFullscreen().catch(()=>{});
  }
  ecFullscreenOwned=false;
}
function ecFullscreenChanged() {
  if(document.fullscreenElement) {
    if(ecFullscreenPending) {ecFullscreenOwned=true;}
    if(!ecPresentation&&ecFullscreenOwned&&document.exitFullscreen) {document.exitFullscreen().catch(()=>{});}
    else {windowResized();}
  } else {
    const ecWasOwned=ecFullscreenOwned; ecFullscreenOwned=false;
    if(ecWasOwned&&ecPresentation) {ecSetPresentation(false);}
    else {windowResized();}
  }
}
function ecTogglePresentation() {
  if(ecPresentation) {ecLeavePresentation();return;}
  ecSetPresentation(true);
  // Called from a click/key gesture. Embedded editors may deny fullscreen;
  // the clean, fitted in-page presentation still works in that case.
  if(!document.fullscreenElement&&!ecFullscreenPending&&document.documentElement.requestFullscreen) {
    ecFullscreenPending=true;
    try {
      Promise.resolve(document.documentElement.requestFullscreen()).then(()=>{
        ecFullscreenOwned=Boolean(document.fullscreenElement);
        if(!ecPresentation&&ecFullscreenOwned) {ecLeavePresentation();}
      }).catch(()=>{}).finally(()=>{ecFullscreenPending=false;});
    } catch(ecError) {ecFullscreenPending=false;}
  }
}
function ecApplySeed() {
  const ecText=String(ecSeedInput.value()).trim();
  const ecNumber=Number(ecText);
  if(!/^\d+$/.test(ecText)||!Number.isInteger(ecNumber)||ecNumber<0||ecNumber>4294967295) {
    ecSeedMessage.html('Enter a whole number from 0 to 4294967295.'); return;
  }
  ecReset(ecNumber); ecRefresh();
  ecSeedMessage.html('Seed started at age zero; current climate settings retained.');
}
function ecCopySeed() {
  const ecText=String(ecSeed);
  ecSeedInput.value(ecText);
  if(navigator.clipboard&&navigator.clipboard.writeText) {
    navigator.clipboard.writeText(ecText).then(()=>ecSeedMessage.html('Seed copied.')).catch(ecSelectSeed);
  } else {ecSelectSeed();}
}
function ecSelectSeed() {
  ecSeedInput.elt.focus(); ecSeedInput.elt.select();
  ecSeedMessage.html('Seed selected. Press Ctrl+C (Windows) or Cmd+C (Mac).');
}
function ecAdvance(n) {
  // Each click replaces the target, measured from current age.
  ecStartDay=ecDay; ecTargetDay=ecDay+n;
  ecMode='advance'; ecRefresh();
}
function ecToggle() {
  if(ecMode==='advance') ecMode='advancePaused';
  else if(ecMode==='advancePaused') ecMode='advance';
  else ecMode=ecMode==='continuous'?'paused':'continuous';
  ecRefresh();
}
function ecTick() {
  const ecManualValue=ecAuto.checked()?null:Number(ecManual.value());
  const ecBudget=ecMode==='advance'?Math.min(120,ecTargetDay-ecDay):
    ecMode==='continuous'?Math.max(1,Math.round(Number(ecRate.value())/10)):0;
  const ecStarted=performance.now();
  for(let ecI=0;ecI<ecBudget;ecI++) {
    ecStep(ecManualValue);
    if(performance.now()-ecStarted>=8) break;
  }
  if(ecMode==='advance' && ecDay>=ecTargetDay) ecMode='paused';
  ecRefresh();
  ecTimer=setTimeout(ecTick,100);
}
function ecRefresh() {
  const t=ecAuto.checked()?ecTemp:Number(ecManual.value());
  ecAgeLabel.html(`${Math.floor(ecDay/365)} YEARS / ${ecDay%365} DAYS`);
  ecTempLabel.html(`${t.toFixed(1)} °C — ${t<5?'Extreme cold':t<20?'Cold stress':t<=30?'Healthy range':t<45?'Heat stress':'Extreme heat'}`);
  ecTempLabel.style('color',`rgb(${ecColor(t).map(Math.round).join(',')})`);
  ecManualLabel.html(`Manual temperature: ${ecManual.value()} °C`);
  ecManual.elt.disabled=ecAuto.checked();
  ecRateLabel.html(`${ecRate.value()} days/s (approx.)`);
  ecPauseButton.html(ecMode==='advance'?'Pause advance':ecMode==='advancePaused'?'Resume advance':ecMode==='continuous'?'Pause aging':'Resume aging');
  const ecRemaining=Math.max(0,ecTargetDay-ecDay);
  const ecFraction=ecTargetDay>ecStartDay?ecLimit((ecDay-ecStartDay)/(ecTargetDay-ecStartDay),0,1):0;
  ecProgressBar.elt.value=ecFraction;
  ecProgressLabel.html(ecRemaining>0?`${ecMode==='advancePaused'?'Advance paused':'Advancing'} | Target: ${(ecTargetDay/365).toFixed(2)} years | ${(ecRemaining/365).toFixed(2)} years remaining (${Math.floor(ecFraction*100)}%)`:ecMode==='continuous'?'Continuous aging':ecFraction===1?'Advance complete':'Aging paused');
  const ecMean=arr=>Math.round(arr.reduce((sum,v)=>sum+v,0)/EC_N*100);
  const ecThermo=ecThermalState(t);
  ecMorphLabel.html(`Body: ${ecMorph.length.toFixed(2)}× axial length | ${ecMorph.width.toFixed(2)}× radial width | Curvature: ${ecMorph.curve.toFixed(2)} | Morphogenesis age: ${(ecMorph.days/365).toFixed(1)} years<br>Regional growth (front / middle / rear): ${ecMorph.front.toFixed(2)} / ${ecMorph.middle.toFixed(2)} / ${ecMorph.rear.toFixed(2)} | Flattening: ${ecMorph.oval.toFixed(2)} | Cold / heat history: ${Math.round(ecMorph.coldMemory*100)}% / ${Math.round(ecMorph.hotMemory*100)}%`);
  const ecCounts=Object.fromEntries(EC_FORMS.map(ecName=>[ecName,0]));
  let ecDeveloping=0, ecDominant=0;
  for(const ecSite of ecSites) {
    ecCounts[ecSite.kind]++; if(ecSite.phase!=='mature') {ecDeveloping++;}
    if(ecHierarchy(ecSite.id)==='primary') {ecDominant++;}
  }
  ecAnatomyLabel.html(`Anatomy: ${EC_FORMS.filter(ecName=>ecCounts[ecName]).map(ecName=>`${ecName} ${ecCounts[ecName]}`).join(' / ')||'forming'} | Developing: ${ecDeveloping} | Transformations: ${ecAnatomy.transforms} | Retired: ${ecAnatomy.retired} | Primary structures: ${ecDominant}`);
  const ecRoundCounts=EC_CIRCULAR_FORMS.map(ecName=>`${ecName} ${ecCircular.sites.filter(ecS=>ecS.kind===ecName).length}`).join(' / ');
  const ecRoundGrowing=ecCircular.sites.filter(ecS=>ecS.progress<1&&!ecS.retiring).length;
  const ecRoundGate=t<20?'cold dormancy':t>30?'heat injury / growth paused':ecCircular.exposure>=EC_ROUND_EXPOSURE_GATE?'active / eligible':'building healthy exposure';
  const ecRoundDebt=ecCircular.sites.length?ecCircular.sites.reduce((ecSum,ecS)=>ecSum+ecS.damage,0)/ecCircular.sites.length:0;
  ecCircularLabel.html(`Circular anatomy: ${ecRoundCounts} | ${ecRoundGrowing} immature | ${ecCircular.births} formed / ${ecCircular.retired} retired (${ecCircular.heatDeaths} heat deaths)<br>Circular response: ${ecRoundGate} | Healthy exposure: ${ecCircular.exposure.toFixed(1)}/${EC_ROUND_EXPOSURE_GATE} effective days (max ${EC_ROUND_EXPOSURE_MAX}) | Mean heat injury: ${Math.round(ecRoundDebt/EC_ROUND_DAMAGE_MAX*100)}% | Last daily thermal change: ${ecCircular.lastChange.toFixed(1)} °C`);
  ecSeedLabel.html(`SEED: ${ecSeed}`);
  const ecBirth=ecImprint.firstTemp===null?(ecImprint.missing?'unknown (older save)':ecAuto.checked()?`pending — seeded ${ecClimateState.kind} start (${ecClimateState.birthTemp.toFixed(1)}°C)`:`pending — manual ${ecManual.value()}°C`):`${ecImprint.firstTemp.toFixed(1)}°C (${ecImprint.firstMode})`;
  const ecDenom=Math.max(1,ecImprint.samples);
  const ecProfile=ecImprintProfile();
  ecClimateLabel.html(`Birth environment: ${ecBirth} | ${ecClimateState.eventLeft>0&&ecAuto.checked()?ecClimateState.eventAmp>0?'heatwave':'cold snap':'no active extreme event'}<br>First-year imprint: ${ecImprint.samples}/365 days recorded${ecImprint.missing?` (${ecImprint.missing} unavailable from older save)`:''} | ${ecDay>=365?'locked':'forming'} | Cold / healthy / hot: ${(100*ecImprint.cold/ecDenom).toFixed(1)}% / ${(100*ecImprint.healthy/ecDenom).toFixed(1)}% / ${(100*ecImprint.hot/ecDenom).toFixed(1)}%<br>Intensity-weighted imprint: cold ${(100*ecProfile.cold).toFixed(1)}% / heat ${(100*ecProfile.hot).toFixed(1)}% | Axial tendency: ${(100*ecMorph.axialSignal).toFixed(0)}% (negative = compact, positive = elongated)`);
  ecUpdateViewLabel();
  const ecGL=drawingContext;
  const ecBox=ecCanvas.elt.getBoundingClientRect();
  ecPerfLabel.html(`FPS: ${ecMeasuredFPS.toFixed(1)} / 30 target | Drawing buffer: ${ecGL.drawingBufferWidth} × ${ecGL.drawingBufferHeight} | Display: ${Math.round(ecBox.width)} × ${Math.round(ecBox.height)} CSS px | Total line segments: ${ecLineCount} | Appendage segments: ${ecAppendLines}/${EC_APPEND_BUDGET} | Circular segments: ${ecCircularLines}/${EC_CIRCULAR_BUDGET} | Particles: ${ecDroplets.length}`);
  ecStatus.html(`Active growth regions: ${ecSites.length} | Appendage lines: ${ecAppendLines}/${EC_APPEND_BUDGET} | Heat damage: ${ecMean(ecHeat)}% | Cold damage: ${ecMean(ecCold)}% | Motion: ${Math.round(ecThermo.motionScale*100)}% | Body size: ${Math.round(ecThermo.sizeScale*100)}% | Seed: ${ecSeed}`);
}
// Independent mixed stream: birth climate, weather and extreme events are reproducible.
function ecClimateHash(ecValue) {
  let ecH=ecValue>>>0;
  ecH=Math.imul(ecH^(ecH>>>16),0x7feb352d)>>>0;
  ecH=Math.imul(ecH^(ecH>>>15),0x846ca68b)>>>0;
  return (ecH^(ecH>>>16))>>>0;
}
function ecClimateNew(ecSeedValue) {
  const ecC={rng:ecClimateHash(ecSeedValue^0x53b8f091),kind:'temperate',birthTemp:25,phase:0,anomaly:0,natural:25,eventLeft:0,eventDuration:0,eventAmp:0};
  const ecChoice=Math.floor(ecMorphRand(ecC)*3),ecU=ecMorphRand(ecC);
  ecC.kind=['cold','temperate','hot'][ecChoice];
  ecC.birthTemp=ecChoice===0?-5+10*ecU:ecChoice===1?15+20*ecU:45+10*ecU;
  ecC.phase=ecChoice===0?-Math.PI/2:ecChoice===2?Math.PI/2:ecMorphRand(ecC)*2*Math.PI;
  ecC.anomaly=ecC.birthTemp-(25+12*Math.sin(2*Math.PI/365+ecC.phase)+6*Math.sin(2*Math.PI/4015));
  return ecC;
}
function ecClimate(d) {
  const ecC=ecClimateState;
  if(d===1) {ecC.natural=ecC.birthTemp;return ecC.natural;}
  // Weather anomalies persist; extreme events have finite duration and a smooth envelope.
  ecWeather=ecLimit(ecWeather*0.965+(ecMorphRand(ecC)-0.5)*2.2,-10,10);
  if(ecC.eventLeft===0&&ecMorphRand(ecC)<0.0035) {
    ecC.eventDuration=8+Math.floor(ecMorphRand(ecC)*28); ecC.eventLeft=ecC.eventDuration;
    ecC.eventAmp=(ecMorphRand(ecC)<0.5?-1:1)*(7+ecMorphRand(ecC)*13);
  }
  let ecEvent=0;
  if(ecC.eventLeft>0) {
    ecEvent=ecC.eventAmp*Math.sin(Math.PI*(ecC.eventDuration-ecC.eventLeft+1)/(ecC.eventDuration+1));
    ecC.eventLeft--;
  }
  const ecGoal=25+12*Math.sin(d*2*Math.PI/365+ecC.phase)+6*Math.sin(d*2*Math.PI/4015)+ecC.anomaly*Math.exp(-(d-1)/180)+ecWeather+ecEvent;
  ecC.natural=ecLimit(ecC.natural+ecLimit((ecGoal-ecC.natural)*0.22,-3,3),-5,55);
  return ecC.natural;
}
function ecImprintNew() {
  return {samples:0,missing:0,cold:0,healthy:0,hot:0,coldDose:0,hotDose:0,healthyDose:0,firstTemp:null,firstMode:null};
}
function ecImprintRecord(ecT,ecManualMode) {
  if(ecDay>365) return;
  const ecI=ecImprint;
  if(ecDay===1) {ecI.firstTemp=ecT;ecI.firstMode=ecManualMode?'manual':'synthetic';}
  ecI.samples++;
  if(ecT<20) {ecI.cold++;ecI.coldDose+=ecLimit((20-ecT)/25,0,1);}
  else if(ecT>30) {ecI.hot++;ecI.hotDose+=ecLimit((ecT-30)/25,0,1);}
  else {ecI.healthy++;ecI.healthyDose+=1-0.65*Math.abs(ecT-25)/5;}
}
function ecImprintProfile() {
  const ecI=ecImprint,ecDiv=Math.max(1,ecI.samples+ecI.missing);
  return {cold:ecI.coldDose/ecDiv,hot:ecI.hotDose/ecDiv,healthy:ecI.healthyDose/ecDiv};
}
function ecClimateValid(ecC) {
  return ecC&&Number.isInteger(ecC.rng)&&ecC.rng>=0&&ecC.rng<=4294967295&&['cold','temperate','hot'].includes(ecC.kind)&&[ecC.birthTemp,ecC.phase,ecC.anomaly,ecC.natural,ecC.eventAmp].every(Number.isFinite)&&ecC.birthTemp>=-5&&ecC.birthTemp<=55&&ecC.natural>=-5&&ecC.natural<=55&&Math.abs(ecC.phase)<=7&&Math.abs(ecC.anomaly)<=60&&Math.abs(ecC.eventAmp)<=20&&Number.isInteger(ecC.eventLeft)&&Number.isInteger(ecC.eventDuration)&&ecC.eventLeft>=0&&ecC.eventLeft<=ecC.eventDuration&&ecC.eventDuration<=35;
}
function ecImprintValid(ecI,ecAge) {
  return ecI&&['samples','missing','cold','healthy','hot'].every(ecK=>Number.isInteger(ecI[ecK])&&ecI[ecK]>=0)&&ecI.samples+ecI.missing===Math.min(ecAge,365)&&ecI.cold+ecI.healthy+ecI.hot===ecI.samples&&['cold','hot','healthy'].every(ecK=>Number.isFinite(ecI[ecK+'Dose'])&&ecI[ecK+'Dose']>=0&&ecI[ecK+'Dose']<=ecI[ecK]+1e-8)&&((ecI.firstTemp===null&&ecI.firstMode===null)||(Number.isFinite(ecI.firstTemp)&&ecI.firstTemp>=-5&&ecI.firstTemp<=55&&['manual','synthetic'].includes(ecI.firstMode)));
}
function ecStep(manual) {
  ecDay++;
  const natural = ecClimate(ecDay);
  ecTemp = manual === null ? natural : manual;
  ecImprintRecord(ecTemp,manual!==null);
  ecMorphStep(ecTemp);
  ecAnatomyBirthStep();
  const hot = Math.max(0, (ecTemp-30)/25), cold = Math.max(0, (20-ecTemp)/25);
  for (let z=0; z<EC_R; z++) {
    for (let a=0; a<EC_A; a++) {
      const k=z*EC_A+a;
      // Fixed, spatially correlated sensitivity; not randomized each day.
      const exposure = ecSensitivity[k]+0.18*Math.min(1,ecGrowth[k]/60);
      ecHeat[k] = ecLimit(ecHeat[k]+hot*exposure*0.012*(1-ecHeat[k])-0.00015*ecHeat[k],0,1);
      ecCold[k] = ecLimit(ecCold[k]+cold*exposure*0.012*(1-ecCold[k])-0.00015*ecCold[k],0,1);
      const near = (ecGrowth[z*EC_A+(a+1)%EC_A]+ecGrowth[z*EC_A+(a+EC_A-1)%EC_A])/2;
      ecScratch[k] = ecLimit(ecGrowth[k]+0.004*(near-ecGrowth[k]),0,125);
    }
  }
  [ecGrowth,ecScratch]=[ecScratch,ecGrowth];
  ecAnatomyStep();
  ecCircularStep(ecTemp);
}
// Fixed Gaussian tissue weights: no repeated exponential calculations per site/day.
const EC_GROWTH_KERNEL=Array.from({length:35},(_,i)=>Math.exp(-Math.pow(Math.floor(i/7)-2,2)/2-Math.pow(i%7-3,2)/4));
// Separate deterministic morphogenesis RNG: does not consume the V3 climate RNG.
function ecMorphRand(m) {
  m.rng=(Math.imul(1664525,m.rng)+1013904223)>>>0;
  return m.rng/4294967296;
}
// Additional traits use an independent, mixed seed, so nearby seeds do not
// systematically give similar regional anatomy. No render-time randomness enters this state.
const EC_BODY_EXTRA=['front','middle','rear','waist','oval','lobes','wave'];
const EC_MORPH_FIELDS=['length','width','curve','taper','bulge','asym','twist',...EC_BODY_EXTRA];
const EC_BODY_TRAITS=['radial','thermalResponse','front','middle','rear','waist','oval','lobes','wave','plasticity'];
const EC_BODY_BOUNDS={length:[0.48,4.8],width:[0.40,2.5],curve:[-1,1],taper:[-0.75,0.75],bulge:[-0.30,0.65],asym:[-0.38,0.38],twist:[-1.1,1.1],front:[-0.45,0.90],middle:[-0.45,0.90],rear:[-0.45,0.90],waist:[0,0.65],oval:[-0.60,0.60],lobes:[0,0.28],wave:[-0.38,0.38]};
// Preserve the original signed axial trajectory as an independent state variable.
// A smooth, bounded gain expands only its positive side. Compact development is
// exactly unchanged, even when a trajectory crosses the birth-length threshold.
const EC_AXIAL_GAIN=4.5;
function ecExpandedLength(ecBase) {
  if(ecBase<=1) return ecBase;
  const ecReach=EC_BODY_BOUNDS.length[1]-1;
  const ecD=ecLimit(ecBase-1,0,ecReach);
  return 1+ecReach*EC_AXIAL_GAIN*ecD/(ecReach+(EC_AXIAL_GAIN-1)*ecD);
}
// Inverse for legacy saves: preserve the displayed anatomy at the moment of load.
function ecBaseFromLength(ecLength) {
  if(ecLength<=1) return ecLength;
  const ecReach=EC_BODY_BOUNDS.length[1]-1;
  const ecD=ecLimit(ecLength-1,0,ecReach);
  return 1+ecReach*ecD/(ecReach*EC_AXIAL_GAIN-(EC_AXIAL_GAIN-1)*ecD);
}
function ecAxialStateValid(m) {
  return Number.isFinite(m.axialBaseLength)&&m.axialBaseLength>=EC_BODY_BOUNDS.length[0]-1e-8&&m.axialBaseLength<=EC_BODY_BOUNDS.length[1]+1e-8&&Math.abs(ecExpandedLength(m.axialBaseLength)-m.length)<1e-8;
}
function ecBodyTraits(ecSeedValue) {
  let ecHash=(ecSeedValue^0x6f3b84d1)>>>0;
  ecHash=Math.imul(ecHash^(ecHash>>>16),0x7feb352d)>>>0;
  ecHash=Math.imul(ecHash^(ecHash>>>15),0x846ca68b)>>>0;
  const ecStream={rng:(ecHash^(ecHash>>>16))>>>0};
  const ecOut={};
  for(const ecName of EC_BODY_TRAITS) {ecOut[ecName]=ecMorphRand(ecStream);}
  return ecOut;
}
function ecMorphNew(seed) {
  const m={rng:(seed^0xa5e2b1c7)>>>0,days:0,length:1,width:1,curve:0,taper:0,bulge:0,asym:0,twist:0,drift:0,thermal:0};
  const r=()=>ecMorphRand(m);
  m.traits={elong:r(),curve:r()*2-1,taper:r()*2-1,bulge:r(),asym:r()*2-1,twist:r()*2-1,rate:0.00075+r()*0.0009};
  return ecMorphUpgrade(m,seed);
}
function ecMorphUpgrade(m,ecSeedValue) {
  // Older saved creatures retain their developed proportions and original RNG state.
  // New regional traits start neutral and develop from the moment of migration.
  for(const ecName of EC_BODY_EXTRA) {m[ecName]=0;}
  for(const ecName of EC_MORPH_FIELDS) {const ecBounds=EC_BODY_BOUNDS[ecName]; m[ecName]=ecLimit(m[ecName],ecBounds[0],ecBounds[1]);}
  m.bodyTraits=ecBodyTraits(ecSeedValue);
  m.variation=Array(9).fill(0);
  m.axialSignal=0;
  m.axialBaseLength=ecBaseFromLength(m.length);
  m.hotMemory=Math.max(0,m.thermal||0);
  m.coldMemory=Math.max(0,-(m.thermal||0));
  return m;
}
function ecMorphStep(t) {
  const m=ecMorph,g=m.traits,b=m.bodyTraits;
  m.days++;
  // Slowly changing independent developmental signals, with multi-year correlation.
  // Random impulses are seeded and saved, not sampled from frame rate or real time.
  const ecPlastic=0.65+0.75*b.plasticity;
  for(let ecI=0;ecI<m.variation.length;ecI++) {
    m.variation[ecI]=ecLimit(m.variation[ecI]*0.9993+(ecMorphRand(m)-0.5)*0.047,-1,1);
  }
  const n=m.variation;
  m.drift=ecLimit(m.drift*0.998+(ecMorphRand(m)-0.5)*0.018,-0.35,0.35);
  m.thermal+=0.002*((t-25)/30-m.thermal);
  // Environmental history persists independently of current display contraction.
  const ecHot=ecLimit((t-30)/25,0,1),ecCold=ecLimit((20-t)/25,0,1);
  m.hotMemory+=0.0017*(ecHot-m.hotMemory);
  m.coldMemory+=0.0017*(ecCold-m.coldMemory);
  const h=m.hotMemory,c=m.coldMemory;
  const ecP=ecImprintProfile(),ecW=EC_DEV_WEIGHTS;
  // Inherited axial drive is symmetric around neutral, independent of radial drive.
  // Mixed hashing avoids nearly identical traits for adjacent numerical seeds.
  const ecAxialGene=2*(ecClimateHash(ecSeed^0x19ca41f3)/4294967296)-1;
  // Individual sensitivity moderates the signed environmental signals before weighting.
  // This keeps even permanent extreme climates from dictating every individual outcome.
  const ecSensitivityToClimate=0.25+0.40*b.thermalResponse;
  const ecAxial=ecLimit(ecW.inherited*ecAxialGene+ecW.imprint*ecSensitivityToClimate*(ecP.hot-ecP.cold)+ecW.ongoing*ecSensitivityToClimate*(h-c)+ecW.noise*n[0],-1,1);
  const ecRadial=ecLimit(ecW.inherited*(2*b.radial-1)+ecW.imprint*(ecP.cold-0.55*ecP.hot)+ecW.ongoing*(c-0.55*h)+ecW.noise*n[1],-1,1);
  m.axialSignal=ecAxial;
  // Neutral target = birth length. Negative and positive drives are equally possible,
  // but the physical bounds allow much more elongation than shortening.
  const ecAxMag=ecLimit(Math.abs(ecAxial)*2.0,0,1),ecRadMag=ecLimit(Math.abs(ecRadial)*2.0,0,1);
  const targets={length:ecAxial>=0?1+3.65*ecAxMag:1-0.50*ecAxMag,
    width:ecRadial>=0?1+1.40*ecRadMag:1-0.55*ecRadMag,
    curve:g.curve*0.70+0.43*n[2]*ecPlastic,
    taper:g.taper*0.42+0.32*n[3]+0.11*h,
    bulge:(g.bulge-0.45)*0.55+0.22*c+0.16*ecP.cold+0.25*n[4],
    asym:g.asym*0.22+0.16*n[5],twist:g.twist*0.65+0.32*n[6],
    front:(b.front-0.42)*0.85+0.38*n[3]+0.11*c,
    middle:(b.middle-0.40)*0.92+0.40*n[4]+0.22*c+0.16*ecP.cold,
    rear:(b.rear-0.42)*0.85+0.38*n[5]+0.11*c,
    waist:Math.max(0,(b.waist-0.25)*0.65+0.35*n[6]),
    oval:(b.oval-0.5)*0.85+0.34*n[7],
    lobes:Math.max(0,(b.lobes-0.22)*0.28+0.18*n[8]),
    wave:(b.wave-0.5)*0.52+0.25*n[2]};
  const rate=g.rate*(1-0.55*Math.max(ecHot,ecCold));
  for(const ecName of EC_MORPH_FIELDS) {
    const ecBounds=EC_BODY_BOUNDS[ecName];
    const ecTarget=ecLimit(targets[ecName],ecBounds[0],ecBounds[1]);
    if(ecName==='length') {
      m.axialBaseLength+=rate*(ecTarget-m.axialBaseLength);
      m.length=ecExpandedLength(m.axialBaseLength);
    } else {
      m[ecName]+=rate*(ecTarget-m[ecName]);
    }
  }
}
// One local frame per existing tissue ring. Centreline bends; cross-sections follow it.
function ecMorphFrame(z,thermal) {
  const m=ecMorph, u=(z-10)/10;
  const half=100*m.length;
  const amp=half*0.62*m.curve;
  const phase=u*Math.PI*0.72, ecWavePhase=u*Math.PI*1.55;
  const cx=amp*Math.sin(phase)+half*m.wave*Math.sin(ecWavePhase)*0.35, cz=half*u;
  const slope=amp*Math.PI*0.72*Math.cos(phase)/half+m.wave*0.35*Math.PI*1.55*Math.cos(ecWavePhase);
  const ecFrameMagnitude=Math.hypot(1,slope), bx=1/ecFrameMagnitude,bz=-slope/ecFrameMagnitude;
  const taper=1+m.taper*u;
  const torso=1+m.bulge*Math.cos(u*Math.PI/2);
  // Smooth, overlapping regional fields produce integrated lobes, torso, necks and tapered ends.
  const ecBell=(ecCenter,ecSpread)=>Math.exp(-Math.pow((u-ecCenter)/ecSpread,2));
  const ecRegional=1+m.front*ecBell(-0.69,0.39)+m.middle*ecBell(0,0.54)+m.rear*ecBell(0.69,0.39)
    -m.waist*0.50*(ecBell(-0.38,0.18)+ecBell(0.38,0.18))
    +m.lobes*Math.cos(u*Math.PI*3.3);
  const radius=m.width*ecLimit(taper*torso*ecRegional,0.26,2.0);
  const roll=m.twist*u;
  return {cx:cx*thermal,cz:cz*thermal,bx,bz,cos:Math.cos(roll),sin:Math.sin(roll),radius,u,thermal};
}
function ecMorphPoint(x,y,f,theta) {
  const asym=1+ecMorph.asym*f.u*Math.cos(theta);
  const rx=(x*(1+ecMorph.oval)*f.cos-y*(1-ecMorph.oval)*f.sin)*f.radius*asym;
  const ry=(x*(1+ecMorph.oval)*f.sin+y*(1-ecMorph.oval)*f.cos)*f.radius*asym;
  return [f.cx+rx*f.bx,ry,f.cz+rx*f.bz];
}
// Rotate appendage offsets with their parent section, preserving their own lengths.
function ecMorphOffset(root,x,y,z,f) {
  const rx=x*f.cos-y*f.sin,ry=x*f.sin+y*f.cos;
  return [root[0]+rx*f.bx-z*f.bz,root[1]+ry,root[2]+rx*f.bz+z*f.bx];
}
function ecMorphLegacyValid(m) {
  return m&&Number.isInteger(m.days)&&m.days>=0&&Number.isInteger(m.rng)&&m.rng>=0&&m.rng<=4294967295&&
    EC_MORPH_FIELDS.slice(0,7).every(k=>Number.isFinite(m[k]))&&m.length>=0.7&&m.length<=5&&m.width>=0.35&&m.width<=1.5&&
    ['curve','taper','bulge','asym','twist','drift','thermal'].every(k=>Number.isFinite(m[k])&&Math.abs(m[k])<=1.1)&&
    m.traits&&['elong','curve','taper','bulge','asym','twist','rate'].every(k=>Number.isFinite(m.traits[k]))&&
    m.traits.elong>=0&&m.traits.elong<=1&&m.traits.bulge>=0&&m.traits.bulge<=1&&m.traits.rate>=0.00075&&m.traits.rate<=0.00165&&
    ['curve','taper','asym','twist'].every(k=>Math.abs(m.traits[k])<=1);
}


function ecMorphValid(m) {
  return m&&Number.isInteger(m.days)&&m.days>=0&&Number.isInteger(m.rng)&&m.rng>=0&&m.rng<=4294967295&&
    EC_MORPH_FIELDS.every(ecK=>Number.isFinite(m[ecK])&&m[ecK]>=EC_BODY_BOUNDS[ecK][0]-1e-8&&m[ecK]<=EC_BODY_BOUNDS[ecK][1]+1e-8)&&
    ['drift','thermal'].every(ecK=>Number.isFinite(m[ecK])&&Math.abs(m[ecK])<=1.1)&&
    ['hotMemory','coldMemory'].every(ecK=>Number.isFinite(m[ecK])&&m[ecK]>=0&&m[ecK]<=1)&&
    Array.isArray(m.variation)&&m.variation.length===9&&m.variation.every(ecV=>Number.isFinite(ecV)&&Math.abs(ecV)<=1)&&
    m.bodyTraits&&EC_BODY_TRAITS.every(ecK=>Number.isFinite(m.bodyTraits[ecK])&&m.bodyTraits[ecK]>=0&&m.bodyTraits[ecK]<=1)&&
    m.traits&&['elong','bulge'].every(ecK=>Number.isFinite(m.traits[ecK])&&m.traits[ecK]>=0&&m.traits[ecK]<=1)&&
    ['curve','taper','asym','twist'].every(ecK=>Number.isFinite(m.traits[ecK])&&Math.abs(m.traits[ecK])<=1)&&
    Number.isFinite(m.traits.rate)&&m.traits.rate>=0.00075&&m.traits.rate<=0.00165;
}

// Separate seeded anatomy stream. Each body has inherited preferences, not a fixed species.
const EC_FORMS=['limb','wing','tail','tendril','spine'];
const EC_FORM_FIELDS=['len','axial','bend','joint','fan','branch','thick','flex'];
const EC_FORM_BASE={
  limb:   [200, 0.20,0.20, 0.95,0.05,0.85,0.75,0.25],
  wing:   [220, 0.18,0.15, 0.12,1.00,0.15,0.45,0.40],
  tail:   [310, 1.05,0.42, 0.10,0.02,0.20,0.65,0.85],
  tendril:[245, 0.18,0.95, 0.05,0.02,0.60,0.25,1.00],
  spine:  [110,-0.25,0.15, 0.05,0.02,0.35,0.90,0.12]
};
function ecAnatomyNew(ecSeedValue) {
  const ecState={rng:(ecSeedValue^0x84ac271d)>>>0,nextId:1,transforms:0,retired:0,births:0,weights:[],pairChance:0};
  for(let ecI=0;ecI<EC_FORMS.length;ecI++) {
    ecState.weights.push(0.15+Math.pow(ecMorphRand(ecState),2)*2.5);
  }
  ecState.pairChance=0.10+ecMorphRand(ecState)*0.43;
  return ecState;
}
function ecAnatomyRand() {return ecMorphRand(ecAnatomy);}
function ecChooseForm(ecPrevious=null,ecZ=10) {
  const ecEnd=ecZ<=4||ecZ>=16,ecP=ecImprintProfile();
  const ecWeights=ecAnatomy.weights.map((ecW,ecI)=>{
    const ecName=EC_FORMS[ecI];
    const ecBias=ecName==='tail'?1+0.5*ecP.hot:ecName==='spine'?1+0.35*ecP.cold:ecName==='wing'||ecName==='tendril'?1+0.30*ecP.healthy:1;
    return ecW*ecBias*(ecName===ecPrevious?0.07:1)*(ecName==='tail'?(ecEnd?2.5:0.23):1)*(ecName==='wing'?(ecEnd?0.4:1.2):1);
  });
  let ecPick=ecAnatomyRand()*ecWeights.reduce((ecSum,ecW)=>ecSum+ecW,0);
  for(let ecI=0;ecI<EC_FORMS.length;ecI++) {
    ecPick-=ecWeights[ecI]; if(ecPick<=0) return EC_FORMS[ecI];
  }
  return 'spine';
}
function ecTargetForm(ecKind,ecSide,ecZ) {
  const ecBase=EC_FORM_BASE[ecKind], ecOut={};
  for(let ecI=0;ecI<EC_FORM_FIELDS.length;ecI++) {
    ecOut[EC_FORM_FIELDS[ecI]]=ecBase[ecI]*(0.78+ecAnatomyRand()*0.44);
  }
  ecOut.axial*=ecKind==='tail'?(ecZ<10?-1:1):(ecAnatomyRand()<0.5?-1:1);
  ecOut.bend*=ecSide; ecOut.joint*=ecAnatomyRand()<0.5?-1:1;
  return ecOut;
}
// Stable inherited hierarchy: hash seed and structure identity without consuming any RNG.
// Primary structures can become dominant; secondary and fine structures have smaller targets.
function ecHierarchy(ecId) {
  let ecHash=(ecSeed^Math.imul(ecId,0x9e3779b9))>>>0;
  ecHash=Math.imul(ecHash^(ecHash>>>16),0x7feb352d)>>>0;
  ecHash=Math.imul(ecHash^(ecHash>>>15),0x846ca68b)>>>0;
  const ecRoll=((ecHash^(ecHash>>>16))>>>0)/4294967296;
  return ecRoll<0.18?'primary':ecRoll<0.53?'secondary':'fine';
}
function ecHierarchyGoal(ecGoal,ecId,ecKeepLength=false) {
  const ecRank=ecHierarchy(ecId);
  const ecFactor=ecRank==='primary'?1.32:ecRank==='secondary'?0.91:0.60;
  if(!ecKeepLength) {ecGoal.len=ecLimit(ecGoal.len*ecFactor,12,395);}
  else {ecGoal.len=ecLimit(ecGoal.len,12,ecRank==='primary'?395:ecRank==='secondary'?285:190);}
  ecGoal.thick=ecLimit(ecGoal.thick*(ecRank==='primary'?1.40:ecRank==='secondary'?1.0:0.72),0.05,1.85);
  ecGoal.fan=ecLimit(ecGoal.fan*(ecRank==='primary'?1.10:ecRank==='secondary'?1:0.78),0,1.45);
  ecGoal.branch=ecLimit(ecGoal.branch*(ecRank==='primary'?1.15:ecRank==='secondary'?1:0.85),0,1.5);
  return ecGoal;
}
function ecNewAppendage(ecZ,ecA,ecKind,ecSide=ecAnatomyRand()<0.5?-1:1) {
  const ecGoal=ecHierarchyGoal(ecTargetForm(ecKind,ecSide,ecZ),ecAnatomy.nextId);
  const ecForm={...ecGoal,len:4,fan:0,branch:0,thick:0.15};
  return {id:ecAnatomy.nextId++,z:ecZ,a:ecA,kind:ecKind,nextKind:ecKind,side:ecSide,angle:ecAnatomyRand()*Math.PI*2,rate:0.07+ecAnatomyRand()*0.11,
    phase:'grow',progress:0,duration:160+ecAnatomyRand()*400,age:0,mass:0.12,form:ecForm,from:{...ecForm},to:ecGoal,
    matureDays:0,rest:350+ecAnatomyRand()*950,lifetime:2400+ecAnatomyRand()*5500,changes:0};
}
function ecRootFree(ecZ,ecA) {
  return !ecSites.some(ecSite=>Math.abs(ecSite.z-ecZ)<=1&&Math.min(Math.abs(ecSite.a-ecA),EC_A-Math.abs(ecSite.a-ecA))<=3);
}
function ecAnatomyBirthStep() {
  if(ecSites.length>=EC_APPEND_SLOTS||ecAnatomyRand()>0.012) return;
  // Birth sites are separated, and some appendages develop in near-symmetrical pairs.
  for(let ecAttempt=0;ecAttempt<9;ecAttempt++) {
    const ecZ=2+Math.floor(ecAnatomyRand()*17),ecA=Math.floor(ecAnatomyRand()*EC_A);
    if(!ecRootFree(ecZ,ecA)) continue;
    const ecKind=ecChooseForm(null,ecZ),ecSite=ecNewAppendage(ecZ,ecA,ecKind);
    ecSites.push(ecSite); ecEvents++; ecAnatomy.births++;
    const ecOther=(EC_A-ecA)%EC_A;
    if(ecSites.length<EC_APPEND_SLOTS&&['limb','wing'].includes(ecKind)&&ecAnatomyRand()<ecAnatomy.pairChance&&ecRootFree(ecZ,ecOther)) {
      const ecTwin=ecNewAppendage(ecZ,ecOther,ecKind,-ecSite.side);
      ecTwin.to.axial=ecSite.to.axial; ecTwin.to.joint=ecSite.to.joint;
      ecSites.push(ecTwin); ecEvents++; ecAnatomy.births++;
    }
    break;
  }
}
function ecBlendForm(ecSite,ecFraction) {
  // Smooth interpolation keeps a connected anatomical path throughout metamorphosis.
  const ecEase=ecFraction*ecFraction*(3-2*ecFraction);
  for(const ecField of EC_FORM_FIELDS) {
    const ecT=ecField==='fan'||ecField==='branch'?Math.pow(ecEase,1.35):ecEase;
    ecSite.form[ecField]=ecSite.from[ecField]+(ecSite.to[ecField]-ecSite.from[ecField])*ecT;
  }
}
function ecAnatomyStep() {
  for(let ecI=ecSites.length-1;ecI>=0;ecI--) {
    const ecSite=ecSites[ecI],ecK=ecSite.z*EC_A+ecSite.a;
    const ecStress=Math.max(ecHeat[ecK],ecCold[ecK]);
    ecSite.age++;
    if(ecSite.phase==='mature') {
      ecSite.matureDays++;
      if(ecSite.matureDays>=ecSite.rest) {
        if(ecSite.age>=ecSite.lifetime) {
          ecSite.phase='retire'; ecSite.progress=0; ecSite.duration=220+ecAnatomyRand()*220;
          ecSite.from={...ecSite.form}; ecSite.to={...ecSite.form,len:4,fan:0,branch:0,thick:0.05};
        } else {
          ecSite.phase='transform'; ecSite.progress=0; ecSite.duration=240+ecAnatomyRand()*500;
          ecSite.nextKind=ecAnatomyRand()<0.60?ecChooseForm(ecSite.kind,ecSite.z):ecSite.kind;
          ecSite.from={...ecSite.form}; ecSite.to=ecTargetForm(ecSite.nextKind,ecSite.side,ecSite.z);
          // A same-family change may further develop an already mature appendage.
          if(ecSite.nextKind===ecSite.kind) {
            ecSite.to.len=ecLimit(ecSite.form.len*(0.85+ecAnatomyRand()*0.5),60,360);
            ecSite.to.branch=ecLimit(ecSite.form.branch+0.10+ecAnatomyRand()*0.23,0,1.2);
          }
          ecHierarchyGoal(ecSite.to,ecSite.id,ecSite.nextKind===ecSite.kind);
        }
      }
      continue; // Mature anatomy is stable; no geometry or tissue growth calculation here.
    }
    ecSite.progress=Math.min(1,ecSite.progress+(1-0.60*ecStress)/ecSite.duration);
    ecBlendForm(ecSite,ecSite.progress);
    ecSite.mass=ecSite.phase==='retire'?Math.max(0,1-ecSite.progress):Math.min(1,ecSite.mass+0.004);
    if(ecSite.phase==='retire'&&ecSite.progress>=1) {
      ecSites.splice(ecI,1); ecAnatomy.retired++; continue;
    }
    // Only active growth reinforces adjacent body tissue; old tissue and scars persist.
    if(ecSite.phase!=='retire') {
      for(let ecDZ=-2;ecDZ<=2;ecDZ++) {
        for(let ecDA=-3;ecDA<=3;ecDA++) {
          const ecJ=(ecSite.z+ecDZ)*EC_A+(ecSite.a+ecDA+EC_A)%EC_A;
          ecGrowth[ecJ]=ecLimit(ecGrowth[ecJ]+ecSite.rate*0.24*EC_GROWTH_KERNEL[(ecDZ+2)*7+ecDA+3]*(1-0.6*ecStress),0,125);
        }
      }
    }
    if(ecSite.progress>=1) {
      if(ecSite.phase==='transform') {ecAnatomy.transforms++; ecSite.changes++;}
      ecSite.kind=ecSite.nextKind; ecSite.phase='mature'; ecSite.matureDays=0; ecSite.rest=350+ecAnatomyRand()*950; ecSite.mass=1;
    }
  }
}
// Six centreline segments + two anatomical rails + four cross-ribs + up to
// fourteen branch/fan segments = at most 36 segments per appendage.
function ecAppendLine(ecP,ecQ,ecCol,ecOpacity,ecWeight) {
  if(ecAppendLines>=EC_APPEND_BUDGET) return;
  ecAppendLines++; ecLine(ecP,ecQ,ecCol,ecOpacity,ecWeight);
}
function ecDrawAppendage(ecSite,ecRoot,ecSection,ecCol,ecScale,ecTime,ecRing) {
  const ecF=ecSite.form,ecTheta=ecSite.a/EC_A*Math.PI*2,ecCos=Math.cos(ecTheta),ecSin=Math.sin(ecTheta);
  const ecLen=ecF.len*ecScale,ecNodes=[ecRoot];
  const ecPlace=(ecRad,ecTan,ecAx)=>ecMorphOffset(ecRoot,ecRad*ecCos-ecTan*ecSin,ecRad*ecSin+ecTan*ecCos,ecAx,ecSection);
  const ecSample=(ecU)=>{
    const ecRad=ecLen*(ecU*(1-0.64*Math.min(1,Math.abs(ecF.axial))) - 0.10*Math.abs(ecF.joint)*Math.max(0,ecU-0.5));
    const ecTan=ecLen*(ecF.bend*ecU*ecU*0.64 + ecF.flex*0.12*ecU*Math.sin(ecSite.angle+ecU*5-ecTime*2));
    const ecAx=ecLen*(ecF.axial*ecU+ecF.joint*Math.max(0,ecU-0.48)*0.90+ecF.flex*0.09*Math.sin(ecU*Math.PI*2+ecTime)*ecU);
    return [ecRad,ecTan,ecAx];
  };
  const ecRank=ecHierarchy(ecSite.id),ecPrimary=ecRank==='primary';
  const ecAttach=ecPrimary?2:1,ecRootBlend=ecLimit(ecLen/70,0,1)*ecSite.mass;
  const ecLeft=ecRing[(ecSite.a+EC_A-ecAttach)%EC_A],ecRight=ecRing[(ecSite.a+ecAttach)%EC_A];
  // Root rails attach to real neighbouring body points, not floating offsets.
  let ecRailL=ecMix(ecRoot,ecLeft,ecRootBlend),ecRailR=ecMix(ecRoot,ecRight,ecRootBlend);
  const ecRadius=Math.min(30*ecScale,ecLen*0.115)*(0.25+0.80*ecF.thick);
  for(let ecJ=1;ecJ<=6;ecJ++) {
    const ecU=ecJ/6,ecC=ecSample(ecU),ecP=ecPlace(...ecC),ecPrev=ecNodes[ecJ-1];
    ecNodes.push(ecP);
    // A local perpendicular to the centreline gives a tapered, connected anatomical envelope.
    const ecBefore=ecSample(Math.max(0,ecU-0.03)),ecAfter=ecSample(Math.min(1,ecU+0.03));
    let ecDR=ecAfter[0]-ecBefore[0],ecDT=ecAfter[1]-ecBefore[1],ecDA=ecAfter[2]-ecBefore[2];
    const ecMag=Math.hypot(ecDR,ecDT,ecDA)||1;
    ecDR/=ecMag; ecDT/=ecMag; ecDA/=ecMag;
    let ecNR=-ecDT*ecDR,ecNT=1-ecDT*ecDT,ecNA=-ecDT*ecDA;
    let ecNormalMag=Math.hypot(ecNR,ecNT,ecNA);
    if(ecNormalMag<0.05) {ecNR=1;ecNT=0;ecNA=0;ecNormalMag=1;}
    const ecTaper=Math.pow(1-ecU,0.65),ecW=ecRadius*ecTaper/ecNormalMag;
    const ecL=ecPlace(ecC[0]-ecNR*ecW,ecC[1]-ecNT*ecW,ecC[2]-ecNA*ecW);
    const ecR=ecPlace(ecC[0]+ecNR*ecW,ecC[1]+ecNT*ecW,ecC[2]+ecNA*ecW);
    ecAppendLine(ecPrev,ecP,ecCol,ecPrimary?240:195,ecPrimary?1.7:1.1);
    ecAppendLine(ecRailL,ecL,ecCol,210,1.1); ecAppendLine(ecRailR,ecR,ecCol,210,1.1);
    if(ecJ===1||ecJ===2||ecJ===4||ecJ===5) {ecAppendLine(ecL,ecR,ecCol,145,0.9);}
    ecRailL=ecL;ecRailR=ecR;
  }
  // Four connected ribs/branches. Wing edges and daughter branches use the same bounded budget.
  let ecLastTip=null;
  for(let ecJ=0;ecJ<4;ecJ++) {
    const ecIndex=ecJ+2,ecU=ecIndex/6,ecC=ecSample(ecU),ecBase=ecNodes[ecIndex];
    const ecFanShape=Math.sin(Math.PI*(ecJ+1)/5),ecBranchShape=0.55+0.45*ecJ/3;
    const ecFanSpan=ecLen*ecF.fan*0.70*ecFanShape,ecForkSpan=ecLen*ecF.branch*0.30*ecBranchShape;
    const ecSpan=ecFanSpan+ecForkSpan;
    if(ecSpan<2) {ecLastTip=null; continue;}
    const ecSign=ecSite.side;
    const ecMid=ecPlace(ecC[0]+ecForkSpan*0.32,ecC[1]+ecSign*ecSpan*0.45,ecC[2]-ecFanSpan*0.15+ecForkSpan*0.2);
    const ecTip=ecPlace(ecC[0]+ecForkSpan*0.68-ecFanSpan*0.17,ecC[1]+ecSign*ecSpan,ecC[2]-ecFanSpan*0.44+ecForkSpan*0.34);
    ecAppendLine(ecBase,ecMid,ecCol,205,1.2); ecAppendLine(ecMid,ecTip,ecCol,215,1.1);
    if(ecLastTip&&ecFanSpan>2) {ecAppendLine(ecLastTip,ecTip,ecCol,ecLimit(ecF.fan*220,0,230),1.1);}
    if(ecForkSpan>4&&ecJ<3) {
      const ecDaughter=ecPlace(ecC[0]+ecForkSpan*0.9,ecC[1]+ecSign*(ecSpan+ecForkSpan*0.26),ecC[2]-ecFanSpan*0.20-ecForkSpan*0.44);
      ecAppendLine(ecMid,ecDaughter,ecCol,ecLimit(ecF.branch*210,0,230),0.9);
    }
    ecLastTip=ecTip;
  }
}
function ecAnatomyValid(ecState,ecList) {
  const ecFormOK=ecF=>ecF&&EC_FORM_FIELDS.every(ecK=>Number.isFinite(ecF[ecK])&&Math.abs(ecF[ecK])<= (ecK==='len'?400:2))&&ecF.len>=0;
  return ecState&&['rng','nextId','births','transforms','retired'].every(ecK=>Number.isInteger(ecState[ecK])&&ecState[ecK]>=0)&&ecState.rng<=4294967295&&Array.isArray(ecState.weights)&&ecState.weights.length===5&&ecState.weights.every(ecW=>Number.isFinite(ecW)&&ecW>0&&ecW<=3)&&Number.isFinite(ecState.pairChance)&&ecState.pairChance>=0&&ecState.pairChance<=1&&ecList.length<=EC_APPEND_SLOTS&&ecList.every(ecS=>ecS&&Number.isInteger(ecS.z)&&ecS.z>=2&&ecS.z<=18&&Number.isInteger(ecS.a)&&ecS.a>=0&&ecS.a<EC_A&&EC_FORMS.includes(ecS.kind)&&EC_FORMS.includes(ecS.nextKind)&&['grow','mature','transform','retire'].includes(ecS.phase)&&[ecS.id,ecS.side,ecS.angle,ecS.rate,ecS.progress,ecS.duration,ecS.age,ecS.mass,ecS.matureDays,ecS.rest,ecS.lifetime,ecS.changes].every(Number.isFinite)&&ecS.duration>0&&ecS.progress>=0&&ecS.progress<=1&&ecFormOK(ecS.form)&&ecFormOK(ecS.from)&&ecFormOK(ecS.to));
}

// Conditional organs use their own RNG: adding them does not change the original body,
// appendage or climate sequence. All four forms are possible in every seed.
function ecCircularNew(ecSeedValue) {
  let ecHash=(ecSeedValue^0xc3915a67)>>>0;
  ecHash=Math.imul(ecHash^(ecHash>>>16),0x7feb352d)>>>0;
  ecHash=Math.imul(ecHash^(ecHash>>>15),0x846ca68b)>>>0;
  const ecState={rng:(ecHash^(ecHash>>>16))>>>0,healthyDays:0,exposure:0,previousTemp:null,lastChange:0,births:0,retired:0,heatDeaths:0,nextId:1,weights:[],sites:[]};
  for(let ecI=0;ecI<4;ecI++) {ecState.weights.push(0.55+1.65*ecMorphRand(ecState));}
  return ecState;
}
function ecCircularRand() {return ecMorphRand(ecCircular);}
function ecCircularChoose() {
  let ecPick=ecCircularRand()*ecCircular.weights.reduce((ecSum,ecW)=>ecSum+ecW,0);
  for(let ecI=0;ecI<4;ecI++) {
    ecPick-=ecCircular.weights[ecI];
    if(ecPick<=0) {return EC_CIRCULAR_FORMS[ecI];}
  }
  return 'crown';
}
function ecCircularBirth() {
  for(let ecTry=0;ecTry<12;ecTry++) {
    const ecZ=2+Math.floor(ecCircularRand()*17),ecA=Math.floor(ecCircularRand()*EC_A);
    const ecNear=ecCircular.sites.some(ecS=>Math.abs(ecS.z-ecZ)<=3&&Math.min(Math.abs(ecS.a-ecA),EC_A-Math.abs(ecS.a-ecA))<=8);
    if(ecNear||!ecRootFree(ecZ,ecA)) {continue;}
    const ecKind=ecCircularChoose();
    const ecS={id:ecCircular.nextId++,kind:ecKind,z:ecZ,a:ecA,progress:0,age:0,stressDays:0,matureDays:0,retiring:false,
      duration:140+ecCircularRand()*260,lifetime:2000+ecCircularRand()*3500,
      radius:65+ecCircularRand()*85,aspect:0.76+ecCircularRand()*0.48,
      angle:ecCircularRand()*Math.PI*2,tilt:(ecCircularRand()-0.5)*0.95,
      count:ecKind==='cluster'?2+Math.floor(ecCircularRand()*2):4+Math.floor(ecCircularRand()*2),
      lobes:Array.from({length:5},()=>0.70+ecCircularRand()*0.60)};
    ecS.resilience=ecCircularResilience(ecSeed,ecS.id); ecS.damage=0;
    ecCircular.sites.push(ecS); ecCircular.births++; return;
  }
}
// Resilience is a stable per-organ trait, independent of the climate and other RNG streams.
function ecCircularResilience(ecSeedValue,ecId) {
  let ecHash=(ecSeedValue^Math.imul(ecId,0x9e3779b1)^0x41c6ce57)>>>0;
  ecHash=Math.imul(ecHash^(ecHash>>>16),0x7feb352d)>>>0;
  ecHash=Math.imul(ecHash^(ecHash>>>15),0x846ca68b)>>>0;
  return 0.75+0.60*((ecHash^(ecHash>>>16))>>>0)/4294967296;
}
// Inherited growth drive is positive in every creature; a stable hash avoids altering
// the independent circular RNG or the inherited body and appendage sequences.
function ecCircularDrive(ecSeedValue) {
  return 0.85+0.30*(ecCircularResilience(ecSeedValue,0)-0.75)/0.60;
}
function ecCircularStep(ecT) {
  const ecHealthy=ecT>=20&&ecT<=30,ecHot=ecT>30;
  const ecQuality=ecHealthy?1-0.65*Math.abs(ecT-25)/5:0;
  const ecHeatIntensity=ecLimit((ecT-30)/25,0,1);
  const ecDelta=ecCircular.previousTemp===null?0:Math.abs(ecT-ecCircular.previousTemp);
  const ecShock=ecLimit((ecDelta-2)/8,0,1);
  ecCircular.previousTemp=ecT; ecCircular.lastChange=ecDelta;
  ecCircular.healthyDays=ecHealthy?ecCircular.healthyDays+1:0;
  // Cold preserves developmental readiness. Heat slowly depletes it. No frame-based aging.
  ecCircular.exposure=ecLimit(ecCircular.exposure+(ecHealthy?ecQuality:ecHot?-(0.08+0.28*ecHeatIntensity):0),0,EC_ROUND_EXPOSURE_MAX);
  if(ecHealthy&&ecCircular.exposure>=EC_ROUND_EXPOSURE_GATE&&ecCircular.sites.length<EC_CIRCULAR_SLOTS&&ecCircularRand()<0.018*ecCircularDrive(ecSeed)*ecQuality*(1+0.25*ecImprintProfile().healthy)) {ecCircularBirth();}
  for(let ecI=ecCircular.sites.length-1;ecI>=0;ecI--) {
    const ecS=ecCircular.sites[ecI]; ecS.age++;
    ecS.stressDays=ecHot?ecS.stressDays+1:0;
    const ecResistance=ecS.resilience;
    if(ecHot) {
      // Even moderate heat causes damage; extreme heat and sudden heating accelerate it.
      ecS.damage=ecLimit(ecS.damage+(0.25+1.35*ecHeatIntensity+0.35*ecShock)/ecResistance,0,EC_ROUND_DAMAGE_MAX);
      if(ecS.damage>=EC_ROUND_DAMAGE_MAX) {
        ecCircular.sites.splice(ecI,1); ecCircular.retired++; ecCircular.heatDeaths++; continue;
      }
    } else if(ecHealthy) {
      ecS.damage=Math.max(0,ecS.damage-(0.65+0.75*ecQuality)*ecResistance);
      const ecBurden=ecS.damage/EC_ROUND_DAMAGE_MAX;
      if(ecS.retiring) {
        ecS.progress=Math.max(0,ecS.progress-1/330);
        if(ecS.progress<=0) {ecCircular.sites.splice(ecI,1);ecCircular.retired++;}
      } else if(ecS.progress<1) {
        ecS.progress=Math.min(1,ecS.progress+ecQuality*(1-0.50*ecBurden)/ecS.duration);
      } else {
        ecS.matureDays++; if(ecS.matureDays>=ecS.lifetime) {ecS.retiring=true;}
      }
    }
    // Cold: no loss of maturity, no damage accumulation, no healing or senescence.
  }
}
// Immediate physical expression is separate from stored development and injury.
function ecCircularAppearance(ecS,ecT,ecTime) {
  const ecColdFactor=ecLimit((20-ecT)/25,0,1);
  const ecHeatBurden=ecLimit(ecS.damage/EC_ROUND_DAMAGE_MAX,0,1);
  const ecThermalSize=1-0.85*ecColdFactor;
  const ecInjurySize=1-0.70*ecHeatBurden;
  const ecHealthy=ecT>=20&&ecT<=30;
  const ecPulse=ecHealthy?1+0.035*Math.sin(ecTime*2+ecS.angle):1;
  const ecMaturity=Math.pow(ecS.progress,0.85);
  const ecRadius=ecS.progress>0?Math.max(ecT<20?3:0.15,ecS.radius*ecMaturity*ecThermalSize*ecInjurySize*ecPulse):0;
  return {radius:ecRadius,damaged:ecT>30||ecS.damage>0};
}
// Legacy saves lack accumulated exposure; reconstruct only from their available streaks.
function ecCircularUpgrade(ecState,ecSeedValue,ecLastTemp,ecDayValue) {
  return {...ecState,heatDeaths:0,exposure:Math.min(EC_ROUND_EXPOSURE_MAX,ecState.healthyDays),previousTemp:ecDayValue>0?ecLimit(ecLastTemp,-5,55):null,lastChange:0,
    sites:ecState.sites.map(ecS=>({...ecS,resilience:ecCircularResilience(ecSeedValue,ecS.id),damage:0,stressDays:0}))};
}
// V4.1.4 mixed hot and cold stress; its stored debt cannot be decomposed reliably.
// Preserve the organs, maturity, RNG, counters and exposure, reset ambiguous damage.
function ecCircularAdaptUpgrade(ecState) {
  return {...ecState,heatDeaths:0,sites:ecState.sites.map(ecS=>({...ecS,damage:0,stressDays:0}))};
}
function ecCircularAdaptValid(ecState) {
  return ecCircularResilienceValid(ecState)&&Number.isSafeInteger(ecState.heatDeaths)&&ecState.heatDeaths>=0&&ecState.heatDeaths<=ecState.retired;
}
function ecCircularResilienceValid(ecState) {
  return ecCircularValid(ecState)&&Number.isFinite(ecState.exposure)&&ecState.exposure>=0&&ecState.exposure<=EC_ROUND_EXPOSURE_MAX&&
    (ecState.previousTemp===null||(Number.isFinite(ecState.previousTemp)&&ecState.previousTemp>=-5&&ecState.previousTemp<=55))&&Number.isFinite(ecState.lastChange)&&ecState.lastChange>=0&&ecState.lastChange<=60&&
    ecState.sites.every(ecS=>Number.isFinite(ecS.resilience)&&ecS.resilience>=0.75&&ecS.resilience<=1.35&&Number.isFinite(ecS.damage)&&ecS.damage>=0&&ecS.damage<=EC_ROUND_DAMAGE_MAX);
}
function ecCircularValid(ecState) {
  return ecState&&['rng','healthyDays','births','retired','nextId'].every(ecK=>Number.isSafeInteger(ecState[ecK])&&ecState[ecK]>=0)&&ecState.rng<=4294967295&&
    Array.isArray(ecState.weights)&&ecState.weights.length===4&&ecState.weights.every(ecW=>Number.isFinite(ecW)&&ecW>0&&ecW<=2.3)&&
    Array.isArray(ecState.sites)&&ecState.sites.length<=EC_CIRCULAR_SLOTS&&ecState.sites.every(ecS=>ecS&&EC_CIRCULAR_FORMS.includes(ecS.kind)&&
      Number.isInteger(ecS.z)&&ecS.z>=2&&ecS.z<=18&&Number.isInteger(ecS.a)&&ecS.a>=0&&ecS.a<EC_A&&
      ['id','age','stressDays','matureDays'].every(ecK=>Number.isSafeInteger(ecS[ecK])&&ecS[ecK]>=0)&&
      Number.isFinite(ecS.progress)&&ecS.progress>=0&&ecS.progress<=1&&Number.isFinite(ecS.duration)&&ecS.duration>=140&&ecS.duration<=600&&
      Number.isFinite(ecS.lifetime)&&ecS.lifetime>=2000&&ecS.lifetime<=5500&&typeof ecS.retiring==='boolean'&&
      Number.isFinite(ecS.radius)&&ecS.radius>=65&&ecS.radius<=150&&Number.isFinite(ecS.aspect)&&ecS.aspect>=0.76&&ecS.aspect<=1.24&&
      Number.isFinite(ecS.angle)&&Math.abs(ecS.angle)<=Math.PI*2&&Number.isFinite(ecS.tilt)&&Math.abs(ecS.tilt)<=0.475&&
      Number.isInteger(ecS.count)&&(ecS.kind==='cluster'?(ecS.count>=2&&ecS.count<=3):(ecS.count>=4&&ecS.count<=5))&&
      Array.isArray(ecS.lobes)&&ecS.lobes.length===5&&ecS.lobes.every(ecV=>Number.isFinite(ecV)&&ecV>=0.70&&ecV<=1.30));
}
// Draw round structures in the moving local body frame. No new simulation randomness
// is consumed during rendering. Each structure has at most 72 line segments.
function ecDrawCircular(ecS,ecRoot,ecSection,ecCol,ecTempShown,ecTime,ecRing) {
  if(ecS.progress<=0) {return;}
  const ecStart=ecCircularLines;
  const ecLook=ecCircularAppearance(ecS,ecTempShown,ecTime);
  const ecRadius=ecLook.radius;
  const ecRoundColor=ecLook.damaged?EC_ROUND_DAMAGE_COLOR:ecCol;
  if(ecRadius<0.15) {return;}
  const ecTheta=ecS.a/EC_A*Math.PI*2,ecCos=Math.cos(ecTheta),ecSin=Math.sin(ecTheta);
  const ecTurn=ecS.angle,ecC=Math.cos(ecTurn),ecD=Math.sin(ecTurn);
  const ecPlace=(ecR,ecT,ecA)=>{
    const ecTang=ecT*ecC-ecA*ecD,ecAx=ecT*ecD+ecA*ecC;
    return ecMorphOffset(ecRoot,ecR*ecCos-ecTang*ecSin,ecR*ecSin+ecTang*ecCos,ecAx,ecSection);
  };
  const ecRoundLine=(ecP,ecQ,ecOpacity=210,ecWeight=1.25)=>{
    if(ecCircularLines>=EC_CIRCULAR_BUDGET||ecCircularLines-ecStart>=EC_CIRCULAR_PER_SITE) {return;}
    ecCircularLines++; ecLine(ecP,ecQ,ecRoundColor,ecLook.damaged?255:ecOpacity,ecWeight,ecLook.damaged);
  };
  const ecConnectRing=(ecPts,ecOpacity=210)=>{
    for(let ecJ=0;ecJ<ecPts.length;ecJ++) {ecRoundLine(ecPts[ecJ],ecPts[(ecJ+1)%ecPts.length],ecOpacity);}
  };
  // Latitudes and longitudinal ribs, with real attachment at the proximal pole.
  const ecSphere=(ecBase,ecT,ecA,ecR,ecAspect,ecLat,ecSides,ecRibs)=>{
    const ecNear=ecPlace(ecBase,ecT,ecA),ecFar=ecPlace(ecBase+2*ecR*ecAspect,ecT,ecA);
    let ecPrev=Array(ecSides).fill(ecNear);
    for(let ecK=1;ecK<=ecLat;ecK++) {
      const ecPhi=Math.PI*ecK/(ecLat+1),ecRingR=ecR*Math.sin(ecPhi),ecAxis=ecBase+ecR*ecAspect*(1-Math.cos(ecPhi));
      const ecPts=Array.from({length:ecSides},(_,ecJ)=>{const ecAng=2*Math.PI*ecJ/ecSides;return ecPlace(ecAxis,ecT+ecRingR*Math.cos(ecAng),ecA+ecRingR*Math.sin(ecAng));});
      ecConnectRing(ecPts);
      for(let ecJ=0;ecJ<ecSides;ecJ+=ecSides/ecRibs) {ecRoundLine(ecPrev[ecJ],ecPts[ecJ],180,1);}
      ecPrev=ecPts;
    }
    for(let ecJ=0;ecJ<ecSides;ecJ+=ecSides/ecRibs) {ecRoundLine(ecPrev[ecJ],ecFar,180,1);}
  };
  // Root struts are attached to actual adjacent tissue vertices.
  const ecBlend=ecLimit(ecRadius/50,0,1),ecBase=ecPlace(ecRadius*0.19,0,0);
  for(const ecSide of [-1,1]) {
    ecRoundLine(ecMix(ecRoot,ecRing[(ecS.a+EC_A+ecSide*2)%EC_A],ecBlend),ecBase,185,1.4);
  }
  if(ecS.kind==='bulge') {
    ecSphere(0,0,0,ecRadius,ecS.aspect,4,10,5); // 65 + 2 lines
  } else if(ecS.kind==='cluster') {
    const ecCore=ecPlace(ecRadius*0.45,0,0);
    ecRoundLine(ecRoot,ecCore,220,1.5);
    for(let ecJ=0;ecJ<ecS.count;ecJ++) {
      const ecAng=2*Math.PI*ecJ/ecS.count,ecR=ecRadius*0.48*ecS.lobes[ecJ];
      const ecT=ecRadius*0.55*Math.cos(ecAng),ecA=ecRadius*0.55*Math.sin(ecAng),ecOffset=ecRadius*(0.40+0.13*ecJ);
      ecRoundLine(ecCore,ecPlace(ecOffset,ecT,ecA),200,1.3);
      ecSphere(ecOffset,ecT,ecA,ecR,ecS.aspect,2,6,3); // 21 per lobe
    }
  } else if(ecS.kind==='membrane') {
    const ecInner=[],ecOuter=[],ecRim=[];
    for(let ecJ=0;ecJ<14;ecJ++) {
      const ecAng=2*Math.PI*ecJ/14,ecX=Math.cos(ecAng),ecY=Math.sin(ecAng),ecLift=ecS.tilt*ecX;
      ecInner.push(ecPlace(ecRadius*(0.18+0.12*ecLift),ecRadius*0.20*ecX,ecRadius*0.20*ecY));
      ecOuter.push(ecPlace(ecRadius*(0.63+0.45*ecLift+0.10*Math.cos(ecAng*2)),ecRadius*ecX,ecRadius*ecS.aspect*ecY));
      ecRim.push(ecPlace(ecRadius*(0.70+0.45*ecLift),ecRadius*0.91*ecX,ecRadius*0.91*ecS.aspect*ecY));
    }
    ecConnectRing(ecInner,175);ecConnectRing(ecOuter,240);ecConnectRing(ecRim,170);
    for(let ecJ=0;ecJ<14;ecJ++) {ecRoundLine(ecInner[ecJ],ecOuter[ecJ],160,1);}
    for(let ecJ=0;ecJ<14;ecJ+=2) {ecRoundLine(ecOuter[ecJ],ecRim[ecJ],150,1);}
  } else {
    // A circular crown of rounded buds, with a common basal ring.
    const ecCrown=[];
    for(let ecJ=0;ecJ<ecS.count;ecJ++) {
      const ecAng=2*Math.PI*ecJ/ecS.count,ecT=ecRadius*0.62*Math.cos(ecAng),ecA=ecRadius*0.62*Math.sin(ecAng);
      const ecR=ecRadius*0.29*ecS.lobes[ecJ],ecH=ecRadius*0.34*ecS.lobes[ecJ];
      const ecFoot=ecPlace(ecRadius*0.24,ecT,ecA);ecCrown.push(ecFoot);ecRoundLine(ecBase,ecFoot,180,1);
      const ecLoopA=[],ecLoopB=[];
      for(let ecK=0;ecK<6;ecK++) {
        const ecPhi=2*Math.PI*ecK/6,ecRPos=ecRadius*0.24+ecH*(1-Math.cos(ecPhi));
        ecLoopA.push(ecPlace(ecRPos,ecT+ecR*Math.sin(ecPhi)*Math.cos(ecAng),ecA+ecR*Math.sin(ecPhi)*Math.sin(ecAng)));
        ecLoopB.push(ecPlace(ecRPos,ecT-ecR*Math.sin(ecPhi)*Math.sin(ecAng),ecA+ecR*Math.sin(ecPhi)*Math.cos(ecAng)));
      }
      ecConnectRing(ecLoopA);ecConnectRing(ecLoopB,185);
    }
    ecConnectRing(ecCrown,190); // up to 70 + 2 root lines
  }
}

const EC_PALETTE = [[-5,[120,35,230]],[5,[35,110,255]],[15,[35,240,120]],[20,[255,20,147]],[30,[255,20,147]],[35,[255,45,35]],[45,[255,135,10]],[55,[194,178,128]]];
function ecMix(a,b,t) { return a.map((v,i)=>v+(b[i]-v)*t); }
function ecColor(t) {
  for (let i=1;i<EC_PALETTE.length;i++) {
    if(t<=EC_PALETTE[i][0]) {
      const [lo,c]=EC_PALETTE[i-1], [hi,d]=EC_PALETTE[i];
      return ecMix(c,d,ecLimit((t-lo)/(hi-lo),0,1));
    }
  }
  return EC_PALETTE[EC_PALETTE.length-1][1];
}
function ecTissue(k,t) {
  const h=ecHeat[k], c=ecCold[k];
  const scar=ecMix(EC_HEAT_SAND,[40,100,255],c/(h+c+0.000001));
  return ecMix(t,scar,Math.pow(Math.max(h,c),2.2)*0.85);
}
function ecThermalState(t) {
  const coldFactor=ecLimit((20-t)/25,0,1), hotFactor=ecLimit((t-30)/25,0,1);
  return {coldFactor,hotFactor,sizeScale:1-0.50*coldFactor+0.15*hotFactor,
    motionScale:1-0.70*coldFactor+1.00*hotFactor,
    pulseScale:1-0.75*coldFactor+1.10*hotFactor};
}
function ecPoint(z,a,pulse,tm,capSide=0,ecPulseStrength=1,ecLocalScale=1) {
  const theta=a/EC_A*TWO_PI, k=z*EC_A+a;
  const wiggle=capSide ? Math.cos(pulse+theta*0.5+(capSide<0?PI:0))*85 : Math.sin(pulse+theta*0.5)*(100-8*Math.abs(z-10));
  const r= Math.max(12,(145+ecGrowth[k]+wiggle*ecPulseStrength+35*(noise(a*0.18,z*0.1,tm)-0.5))*ecLocalScale);
  const f=capSide?ecMorphFrame(capSide<0?-1:21,ecLocalScale):ecMorphFrames[z];
  return ecMorphPoint(r*Math.cos(theta),r*Math.sin(theta),f,theta);
}
function ecLine(p,q,col,opacity,w,ecExact=false) {
  ecLineCount++;
  const rgb=ecExact?col:col.map(v=>ecLimit(Math.round(v/32)*32,0,255));
  const op=ecLimit(Math.round(opacity/32)*32,0,255);
  const wt=Math.max(0.5,Math.round(w*2)/2);
  const ecGroupKey=[...rgb,op,wt].join(',');
  if(!ecGroups.has(ecGroupKey)) ecGroups.set(ecGroupKey,{rgb,op,wt,pts:[]});
  ecGroups.get(ecGroupKey).pts.push(p,q);
}
function ecRenderLines() {
  noFill();
  const ecThickness=Number(ecThicknessControl.value())/100;
  const ecPixelScale=ecResolutionMode==='adaptive'?1:height/EC_EXHIBITION_HEIGHT;
  for(const g of ecGroups.values()) {
    stroke(...g.rgb,g.op); strokeWeight(g.wt*ecThickness*ecPixelScale); beginShape(LINES);
    for(const pt of g.pts) {
      vertex(...pt);
    }
    endShape();
  }
  ecGroups.clear();
}
function ecMaybeEmitHeatParticles(pts,shownTemp,motionScale) {
  const hotFactor=ecThermalState(shownTemp).hotFactor;
  if(hotFactor<=0 || ecDroplets.length>260) return;
  const ecEmissionChance=0.25+hotFactor*0.65;
  const ecBurstMax=Math.floor(1+hotFactor*4);
  if(random(1)<ecEmissionChance) {
    const ecBurstCount=1+Math.floor(random(ecBurstMax));
    for(let ecI=0;ecI<ecBurstCount;ecI++) {
      const ecSource=pts[Math.floor(random(EC_R))][Math.floor(random(EC_A))];
      const ecMag=Math.hypot(...ecSource)||1;
      const ecSpeed=(1.2+hotFactor*3.8)*(0.8+random(0.5))*motionScale;
      ecDroplets.push({x:ecSource[0],y:ecSource[1],z:ecSource[2],
        vx:ecSource[0]/ecMag*ecSpeed+random(-0.3,0.3),
        vy:ecSource[1]/ecMag*ecSpeed+random(-0.3,0.3),
        vz:ecSource[2]/ecMag*ecSpeed+random(-0.3,0.3),
        r:random(3,8)+hotFactor*3,opacity:180+hotFactor*70});
    }
  }
}
function ecUpdateAndRenderDroplets(shownTemp) {
  noStroke(); const dropletColor=ecColor(shownTemp);
  for(let i=ecDroplets.length-1;i>=0;i--) {
    const d=ecDroplets[i]; push(); translate(d.x,d.y,d.z);
    fill(...dropletColor,d.opacity); ellipse(0,0,d.r); pop();
    d.x+=d.vx; d.y+=d.vy; d.z+=d.vz; d.vy-=0.015;
    d.vx*=0.995; d.vy*=0.995; d.vz*=0.995;
    d.opacity=Math.max(80,d.opacity-0.15);
    if(Math.abs(d.x)>Math.max(420,420/ecViewScale)||Math.abs(d.y)>Math.max(420,420/ecViewScale)||Math.abs(d.z)>Math.max(420,420/ecViewScale)) ecDroplets.splice(i,1);
  }
}
function draw() {
  if(ecContextLost||drawingContext.isContextLost()) {return;}
  const shown=ecAuto.checked()?ecTemp:Number(ecManual.value());
  const ecCurrentColor=ecColor(shown);
  const ecThermo=ecThermalState(shown), ecMotionScale=Math.max(0.12,ecThermo.motionScale), ecPulseStrength=Math.max(0.10,ecThermo.pulseScale);
  ecGroups.clear();
  background(0); noFill();
  ecMotionTime+=ecMotionScale;
  const pulse=ecMotionTime*0.05, tm=ecMotionTime*0.02;
  ecLineCount=0;
  const ecActualFPS=frameRate();
  if(Number.isFinite(ecActualFPS)&&ecActualFPS>0) {ecMeasuredFPS=ecMeasuredFPS?0.90*ecMeasuredFPS+0.10*ecActualFPS:ecActualFPS;}
  ecMorphFrames=Array.from({length:EC_R},(_,z)=>ecMorphFrame(z,ecThermo.sizeScale));
  const pts=[];
  for(let z=0;z<EC_R;z++) {
    const ring=[];
    for(let a=0;a<EC_A;a++) {
      ring.push(ecPoint(z,a,pulse,tm,0,ecPulseStrength,ecThermo.sizeScale));
    }
    pts.push(ring);
  }
  for(let z=0;z<EC_R;z++) {
    for(let a=0;a<EC_A;a++) {
      const k=z*EC_A+a, b=(a+1)%EC_A;
      const col=ecTissue(k,ecCurrentColor), damage=Math.max(ecHeat[k],ecCold[k]);
      ecLine(pts[z][a],pts[z][b],col,235-55*damage,1.3+damage*0.7);
      // Eight subtle connecting rails: fixed geometry budget, fade in as body elongates.
      if(z>0&&a%6===0) {ecLine(pts[z-1][a],pts[z][a],col,ecLimit(24+(ecMorph.length-1.15)*50,16,96),0.8);}
    }
  }
  for(const side of [-1,1]) {
    const z=side<0?0:EC_R-1, f=ecMorphFrame(side<0?-1:21,ecThermo.sizeScale);
    for(let a=0;a<EC_A;a+=2) {
      const k=z*EC_A+a, p=ecPoint(z,a,pulse,tm,side,ecPulseStrength,ecThermo.sizeScale), q=ecPoint(z,(a+2)%EC_A,pulse,tm,side,ecPulseStrength,ecThermo.sizeScale);
      const col=ecTissue(k,ecCurrentColor), theta=a/EC_A*TWO_PI;
      const ext=(25+125*noise(a*0.21,tm*0.5+side+2)+ecGrowth[k]*0.5)*ecThermo.sizeScale;
      const tip=ecMorphOffset(p,ext*Math.cos(theta),ext*Math.sin(theta),0,f);
      const inner=[f.cx+(p[0]-f.cx)*0.35,p[1]*0.35,f.cz+(p[2]-f.cz)*0.35];
      ecLine(p,q,col,200,1.3);
      ecLine(inner,tip,col,55,6);
      ecLine(inner,tip,col,235,1.5);
    }
  }
  ecAppendLines=0;
  for(const ecSite of ecSites) {
    ecDrawAppendage(ecSite,pts[ecSite.z][ecSite.a],ecMorphFrames[ecSite.z],ecTissue(ecSite.z*EC_A+ecSite.a,ecCurrentColor),ecThermo.sizeScale,tm,pts[ecSite.z]);
  }
  ecCircularLines=0;
  for(const ecS of ecCircular.sites) {
    ecDrawCircular(ecS,pts[ecS.z][ecS.a],ecMorphFrames[ecS.z],ecTissue(ecS.z*EC_A+ecS.a,ecCurrentColor),shown,tm,pts[ecS.z]);
  }
  // Viewport-relative scale only; age, anatomy and temperature never change manual zoom.
  const ecView=ecGetView();
  const ecLogicalH=ecResolutionMode==='adaptive'?height:EC_EXHIBITION_HEIGHT;
  const ecLogicalW=ecResolutionMode==='adaptive'?width:ecLogicalH*width/height;
  ecViewScale=ecView.zoom/100*Math.min(ecLogicalW,ecLogicalH)/800;
  ecApplyExhibitionCamera();
  push(); translate(ecView.x*ecLogicalW/200,ecView.y*ecLogicalH/200,0); scale(ecViewScale);
  rotateX(ecMotionTime*0.004); rotateY(ecMotionTime*0.008);
  ecRenderLines();
  ecMaybeEmitHeatParticles(pts,shown,ecMotionScale);
  ecUpdateAndRenderDroplets(shown);
  pop();

}
function keyPressed() {
  const ecFocused=document.activeElement;
  if(key==='Escape'&&ecPresentation) {ecLeavePresentation();return false;}
  if(ecFocused&&['INPUT','TEXTAREA','SELECT','BUTTON'].includes(ecFocused.tagName)) {return;}
  if(key==='s'||key==='S') {saveCanvas('worm_lung_v4_2_2_exhibition','png');}
  if(key==='f'||key==='F') {ecTogglePresentation(); return false;}
}

function ecSave() {
  saveJSON({version:422,climate:ecClimateState,imprint:ecImprint,circular:ecCircular,view:ecGetView(),anatomy:ecAnatomy,morph:ecMorph,seed:ecSeed,rng:ecRand,day:ecDay,temp:ecTemp,weather:ecWeather,events:ecEvents,heat:Array.from(ecHeat),cold:Array.from(ecCold),growth:Array.from(ecGrowth),sites:ecSites,auto:ecAuto.checked(),manual:Number(ecManual.value())},'worm_lung_v4_2_2_exhibition_state.json');
}
function ecLoad(file) {
  try {
    const d=typeof file.data==='string'?JSON.parse(file.data):file.data;
    if(!d || ![2,3,4,41,411,412,413,414,415,420,422].includes(d.version) || ([4,41,411,412,413,414,415,420,422].includes(d.version)&&(!(d.version>=412?ecMorphValid(d.morph):ecMorphLegacyValid(d.morph))||d.morph.days>d.day)) || ![d.seed,d.rng,d.day,d.temp,d.weather,d.events,d.manual].every(Number.isFinite) || !Number.isInteger(d.day) || d.day<0 || !['heat','cold','growth'].every(k=>Array.isArray(d[k])&&d[k].length===EC_N&&d[k].every(v=>Number.isFinite(v)&&v>=0&&v<=(k==='growth'?125:1))) || !Array.isArray(d.sites)) throw Error('Invalid Worm Lung state');
    if([41,411,412,413,414,415,420,422].includes(d.version)) {
      if(!ecAnatomyValid(d.anatomy,d.sites)) throw Error('Invalid appendage state');
    } else if(d.sites.length>80||!d.sites.every(s=>s&&Number.isInteger(s.z)&&s.z>=2&&s.z<=18&&Number.isInteger(s.a)&&s.a>=0&&s.a<EC_A&&[s.size,s.angle,s.rate].every(Number.isFinite)&&s.size>=4&&s.size<=170&&s.rate>=0&&s.rate<=0.2)) throw Error('Invalid legacy growth regions');
    if(d.version===413&&!ecCircularValid(d.circular)) {throw Error('Invalid circular anatomy state');}
    if(d.version===414&&!ecCircularResilienceValid(d.circular)) {throw Error('Invalid circular resilience state');}
    if([415,420,422].includes(d.version)&&!ecCircularAdaptValid(d.circular)) {throw Error('Invalid circular adaptation state');}
    if(d.version>=420&&(!ecClimateValid(d.climate)||!ecImprintValid(d.imprint,d.day)||!Number.isFinite(d.morph.axialSignal)||Math.abs(d.morph.axialSignal)>1)) {throw Error('Invalid climate or imprint state');}
    if(d.version===422&&!ecAxialStateValid(d.morph)) {throw Error('Invalid axial development state');}
    ecReset(d.seed); ecRand=d.rng>>>0; ecDay=d.day; ecTemp=d.temp; ecWeather=d.weather; ecEvents=d.events;
    ecHeat=Float64Array.from(d.heat); ecCold=Float64Array.from(d.cold); ecGrowth=Float64Array.from(d.growth);
    if([4,41,411,412,413,414,415,420,422].includes(d.version)) {ecMorph=d.version>=412?d.morph:ecMorphUpgrade(d.morph,d.seed); }
    if(d.version<422) {ecMorph.axialBaseLength=ecBaseFromLength(ecMorph.length);}
    if([41,411,412,413,414,415,420,422].includes(d.version)) {ecAnatomy=d.anatomy; ecSites=d.sites;}
    else {
      // Legacy spikes are promoted to mature spines, keeping the largest within the new rendering budget.
      for(const ecOld of d.sites.slice().sort((a,b)=>b.size-a.size).slice(0,EC_APPEND_SLOTS)) {
        const ecSite=ecNewAppendage(ecOld.z,ecOld.a,'spine');
        ecSite.phase='mature'; ecSite.progress=0; ecSite.age=ecSite.duration; ecSite.form.len=ecOld.size; ecSite.from={...ecSite.form}; ecSite.to={...ecSite.form}; ecSite.mass=1;
        ecSites.push(ecSite);
      }
    }
    if(d.version===413) {ecCircular=ecCircularUpgrade(d.circular,d.seed,d.temp,d.day);}
    if(d.version===414) {ecCircular=ecCircularAdaptUpgrade(d.circular);}
    if([415,420,422].includes(d.version)) {ecCircular=d.circular;}
    if(d.version>=420) {ecClimateState=d.climate;ecImprint=d.imprint;}
    else {
      // Older saves did not record birth history. Unknown days count as neutral,
      // never fabricate a first-year environment. Preserve existing geometry.
      ecImprint.missing=Math.min(d.day,365);ecMorph.axialSignal=0;
      if(d.day>0) {ecClimateState.natural=ecLimit(d.temp,-5,55);}
    }
    ecAuto.checked(Boolean(d.auto)); ecManual.value(ecLimit(d.manual,-5,55));
    if([411,412,413,414,415,420,422].includes(d.version)&&d.view&&[d.view.zoom,d.view.x,d.view.y].every(Number.isFinite)) {ecSetView(d.view);}
    ecRefresh();
  } catch(e) { console.error('State load failed:',e.message); }
}
