let html5QrScanner=null;
let availableCameras=[];
let scannerRunning=false;
function scannerMessage(message){const target=document.getElementById('scanFeedback');if(target)target.textContent=message;}
function setScannerTab(tab){
  document.querySelectorAll('.scanner-tab').forEach(b=>b.classList.toggle('active',b.dataset.scannerTab===tab));
  document.getElementById('cameraPanel').classList.toggle('hidden',tab!=='camera');
  document.getElementById('uploadPanel').classList.toggle('hidden',tab!=='upload');
  scannerMessage('');
  if(tab==='upload'&&scannerRunning)stopCamera();
}
async function prepareScanner(){
  scannerMessage('');
  if(scannerRunning)await stopCamera();
  setScannerTab('camera');
  const select=document.getElementById('cameraSelect');
  select.innerHTML='<option value="">Loading cameras…</option>';
  if(!window.Html5Qrcode){select.innerHTML='<option value="">Scanner library unavailable</option>';scannerMessage('The barcode scanner library could not load. Check your internet connection and refresh.');return;}
  try{
    availableCameras=await Html5Qrcode.getCameras();
    select.innerHTML='';
    if(!availableCameras.length){select.innerHTML='<option value="">No camera detected</option>';scannerMessage('No camera was detected. You can use the Upload image tab instead.');return;}
    availableCameras.forEach((camera,index)=>{const option=document.createElement('option');option.value=camera.id;option.textContent=camera.label||`Camera ${index+1}`;select.appendChild(option);});
    const backCamera=availableCameras.find(c=>/back|rear|environment/i.test(c.label));if(backCamera)select.value=backCamera.id;
    document.getElementById('cameraHint').textContent='Choose a camera, then press Start camera. Hold the barcode steady inside the scan area.';
  }catch(error){select.innerHTML='<option value="">Camera permission unavailable</option>';scannerMessage('Camera access is unavailable. Allow camera permission in your browser, or use Upload image.');}
}
async function startCamera(){
  if(!window.Html5Qrcode){scannerMessage('Scanner library is not available.');return;}
  const cameraId=document.getElementById('cameraSelect').value;
  if(!cameraId){scannerMessage('Please select a camera first.');return;}
  if(scannerRunning)await stopCamera();
  html5QrScanner=new Html5Qrcode('reader');
  scannerMessage('Starting camera…');
  try{
    await html5QrScanner.start(cameraId,{fps:10,qrbox:{width:280,height:130},aspectRatio:1.777,formatsToSupport:[Html5QrcodeSupportedFormats.EAN_13,Html5QrcodeSupportedFormats.EAN_8,Html5QrcodeSupportedFormats.UPC_A,Html5QrcodeSupportedFormats.UPC_E,Html5QrcodeSupportedFormats.CODE_128,Html5QrcodeSupportedFormats.QR_CODE]},decodedText=>{scannerMessage(`Barcode detected: ${decodedText}`);stopCamera().then(()=>window.handleBarcodeResult(decodedText));},()=>{});
    scannerRunning=true;document.getElementById('startCameraBtn').classList.add('hidden');document.getElementById('stopCameraBtn').classList.remove('hidden');scannerMessage('Camera is active. Point it at the barcode.');
  }catch(error){scannerMessage('Could not start camera. Check browser permission and make sure the page uses HTTPS or localhost.');}
}
async function stopCamera(){
  if(html5QrScanner&&scannerRunning){try{await html5QrScanner.stop();}catch(e){}try{html5QrScanner.clear();}catch(e){}}
  scannerRunning=false;html5QrScanner=null;
  const start=document.getElementById('startCameraBtn'),stop=document.getElementById('stopCameraBtn');if(start)start.classList.remove('hidden');if(stop)stop.classList.add('hidden');
}
async function scanUploadedFile(file){
  if(!file)return;
  if(!window.Html5Qrcode){scannerMessage('Scanner library is not available.');return;}
  scannerMessage('Reading barcode from image…');
  try{
    const reader=new Html5Qrcode('reader');
    const decoded=await reader.scanFile(file,true);
    scannerMessage(`Barcode detected: ${decoded}`);
    window.handleBarcodeResult(decoded);
  }catch(error){scannerMessage('Could not read a barcode from this image. Try a clearer, closer photo with the full barcode visible.');}
}
window.prepareScanner=prepareScanner;
window.addEventListener('DOMContentLoaded',()=>{
  document.querySelectorAll('.scanner-tab').forEach(btn=>btn.addEventListener('click',()=>setScannerTab(btn.dataset.scannerTab)));
  document.getElementById('startCameraBtn').addEventListener('click',startCamera);
  document.getElementById('stopCameraBtn').addEventListener('click',stopCamera);
  document.getElementById('barcodeFile').addEventListener('change',e=>scanUploadedFile(e.target.files[0]));
  document.getElementById('scannerModal').addEventListener('click',e=>{if(e.target.id==='scannerModal')stopCamera();});
  document.querySelectorAll('[data-close="scannerModal"]').forEach(btn=>btn.addEventListener('click',stopCamera));
});
