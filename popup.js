// Copyright 2018 The Chromium Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';

//let changeColor = document.getElementById('changeColor');
let bgP = chrome.extension.getBackgroundPage();


var input = document.getElementById("popupTimeAlert"),
    input_val = parseInt(input.value),
    btn_add = document.getElementById("btnAdd"),
    btn_remove = document.getElementById("btnRem");

input.value = bgP.window.extOptions.defaultAlertTime;



btn_add.addEventListener("click", function(){
  input.value = parseInt(input.value) + 10;
}); 
 

btn_remove.addEventListener("click", function(){
  if( (parseInt(input.value) - 10) > 0){
    input.value = parseInt(input.value) - 10;
  }
}); 
 



/*
chrome.storage.sync.get('color', function(data) {
  changeColor.style.backgroundColor = data.color;
  changeColor.setAttribute('value', data.color);
});
*/


//<link rel="icon" type="image/png" href="/image1.png" id="icon"/>  

var logFunction = function(arr){
  console.log(arr);      
}

console.log(chrome.extension.getBackgroundPage());
console.log(chrome.extension.getBackgroundPage().timer);
let bgTimerClass = (chrome.extension.getBackgroundPage().timer);








changeColor.onclick = function(element) {

  let bgP = chrome.extension.getBackgroundPage();

  chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
 
    if( ! bgP.mapTabswithTimer.has(tabs[0].id)) {

      bgP.mapStartTimerQueue.set(tabs[0].id, null);

    }
  });
};








timerStopButton.onclick = function(element) {

  chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
    if( chrome.extension.getBackgroundPage().tabsWithTimer.includes(tabs[0].id)) {
    
    chrome.extension.getBackgroundPage().tabsWithTimer.splice(chrome.extension.getBackgroundPage().tabsWithTimer.indexOf(tabs[0].id),1);

    let preExitWorker = function(){

      let animicon = document.getElementById('extalerticon');
      animicon.parentElement.removeChild(animicon);
      console.log(extFoundFavvIcons);
      for (var i = 0; i < extFoundFavvIcons.length; i++){
        document.getElementsByTagName('head')[0].appendChild(extFoundFavvIcons[i]);
      }

    }



        chrome.tabs.executeScript(
          tabs[0].id,
          //{code: 'document.body.style.backgroundColor = "' + color + '";'}
   
          { code: 'myExWorker.postMessage({msg:"stop"});'+
              '('+ preExitWorker.toString() + ')();',
                  //'console.log(getFavicon()); '+   
                  //'getFavicon(); ',
                  runAt:"document_end" 
          }
          );
      

    }


  });
};
