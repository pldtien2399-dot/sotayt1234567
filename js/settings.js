(function(){
  window.SB_SETTINGS_KEY='sb_settings';
  const defaults={fontSize:'default',pageWidth:'standard',theme:'system',sidebar:'expanded',expandedNodes:{}};
  function load(){try{return {...defaults,...JSON.parse(localStorage.getItem(SB_SETTINGS_KEY)||'{}')}}catch(_){return {...defaults}}}
  function save(patch){const next={...load(),...patch};try{localStorage.setItem(SB_SETTINGS_KEY,JSON.stringify(next))}catch(_){};return next}
  window.SBSettings={load,save,defaults};
})();