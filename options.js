// Copyright 2018 The Chromium Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';


/*
let page = document.getElementById('buttonDiv');
const kButtonColors = ['#3aa757', '#e8453c', '#f9bb2d', '#4688f1'];
function constructOptions(kButtonColors) {
  for (let item of kButtonColors) {
    let button = document.createElement('button');
    button.style.backgroundColor = item;
    button.addEventListener('click', function() {
      chrome.storage.sync.set({color: item}, function() {
        console.log('color is ' + item);
      })
    });
    page.appendChild(button);
  }
}
constructOptions(kButtonColors);
*/


function testAudioAlert(audio){

     let audioPath;

  switch (audio) {
    case "1":
      audioPath = chrome.extension.getURL("res/sounds/1.wav");
      break;
    case "2":
      audioPath = chrome.extension.getURL("res/sounds/2.m4a");
      break;
    case "3":
      audioPath = chrome.extension.getURL("res/sounds/3.ogg");
      break;
    case "4":
      audioPath = chrome.extension.getURL("res/sounds/4.ogg");
      break;
    case "5":
      audioPath = chrome.extension.getURL("res/sounds/5.ogg");
      break;
    default:
      audioPath = chrome.extension.getURL("res/sounds/default.wav");
      break;
  }

  
  document.getElementById("iconAudio"+audio).classList.add("iconNowPlay");

  let myAudio = new Audio(audioPath);
  myAudio.play();

  myAudio.addEventListener("ended", () => {
    document.getElementById("iconAudio"+audio).classList.remove("iconNowPlay");
  })

  
 
}
document.getElementById("iconAudiodefault").addEventListener("click", (ev) =>{
  testAudioAlert(ev.srcElement.getAttribute("data-audio-val"));
})

for( let num of Array.from( [...Array(6).keys()].slice(1) ) ){
  document.getElementById("iconAudio"+num).addEventListener("click", (ev) =>{
    testAudioAlert(ev.srcElement.getAttribute("data-audio-val"))
  });
}


let bgP = chrome.extension.getBackgroundPage();
let options = bgP.window.extOptions;
// Set What is in options
document.getElementById("blinker"+bgP.window.extOptions.blinker).checked = true;
document.getElementById("audio"+bgP.window.extOptions.audioNotification).checked = true;
if(bgP.window.extOptions.recurentAlert){
  document.getElementById("repeatAlert").checked = true;
}
if(bgP.window.extOptions.audio){
  document.getElementById("audioEnable").checked = true;
}
if(bgP.window.extOptions.audioLoop){
  document.getElementById("audioLoop").checked = true;
}
let numerInput = document.getElementById("popupTimeAlert");
numerInput.value = bgP.window.extOptions.defaultAlertTime;

let btn_add = document.getElementById("btnAdd"),
btn_remove = document.getElementById("btnRem");

let btn_close_alert =  document.getElementById("closeAlertBtn");

numerInput.addEventListener("change", () => {

    if( parseInt(numerInput.value) >= 5 && parseInt(numerInput.value) <= 5000 ){
      bgP.window.extOptions.defaultAlertTime =  parseInt(numerInput.value);
      chrome.storage.sync.set({options: bgP.window.extOptions});
    }else{
      displayAlert('error', "Invalid number of seconds, it must be between 5 and 5000!");
    }
  


});

let displayAlert = (type, msg) => {
  if(type === "error"){
    document.getElementById("exAlertBox").classList.remove("alert-success");
    document.getElementById("exAlertBox").classList.add("alert-warning");
  }else if(type === "success"){
    document.getElementById("exAlertBox").classList.remove("alert-warning");
    document.getElementById("exAlertBox").classList.add("alert-success");
  }
  
  document.getElementById("alertMsg").innerHTML = msg;
  document.getElementById("exAlert").classList.remove("alert-hidden");
}


let closeAlert = () => {
  document.getElementById("exAlert").classList.add("alert-hidden");
}
closeAlert();

btn_close_alert.addEventListener("click", function(){
  closeAlert();
}); 


btn_add.addEventListener("click", function(){
  numerInput.value = parseInt(numerInput.value) + 10;
  bgP.window.extOptions.defaultAlertTime =  numerInput.value;
  chrome.storage.sync.set({options: bgP.window.extOptions});
}); 
 

btn_remove.addEventListener("click", function(){
  if( (parseInt(numerInput.value) - 10) >= 5){
    numerInput.value = parseInt(numerInput.value) - 10;
    bgP.window.extOptions.defaultAlertTime =  numerInput.value;
    chrome.storage.sync.set({options: bgP.window.extOptions});
  }else{
    displayAlert('error', "You can't go lower than 5 seconds!");
  }
}); 


// Set options

let switchRepeatAlert =  document.getElementById("repeatAlert"),
switchEnableAudioAlert =  document.getElementById("audioEnable"),
switchEnableLoop = document.getElementById("audioLoop");

switchRepeatAlert.addEventListener("change", () => {
  bgP.window.extOptions.recurentAlert = switchRepeatAlert.checked ;
  chrome.storage.sync.set({options: bgP.window.extOptions});
})

switchEnableAudioAlert.addEventListener("change", () => {
  bgP.window.extOptions.audio = switchEnableAudioAlert.checked;
  chrome.storage.sync.set({options: bgP.window.extOptions});
})

switchEnableLoop.addEventListener("change", () => {
  bgP.window.extOptions.audioLoop = switchEnableLoop.checked;
  chrome.storage.sync.set({options: bgP.window.extOptions});
})

let radioBlinkers = document.getElementsByName("blinker");
for(let  el of radioBlinkers){
  el.addEventListener("change", () => {
    bgP.window.extOptions.blinker = el.value;
    chrome.storage.sync.set({options: bgP.window.extOptions});
  });
  //console.log(el);
}
let radioAlerts = document.getElementsByName("audioAlert");
for(let  el of radioAlerts){
  el.addEventListener("change", () => {
    console.log(el.value);
    bgP.window.extOptions.audioNotification = el.value;
    chrome.storage.sync.set({options: bgP.window.extOptions});
  });
  //console.log(el);
}

//console.log(radioBlinkers);

