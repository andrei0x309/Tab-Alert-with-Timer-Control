// Copyright 2018 The Chromium Authors. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

'use strict';


chrome.runtime.onInstalled.addListener(function() {
  
  
  chrome.storage.sync.set({color: '#3aa757'}, function() {
    console.log('The color is green.');
  });
  
  chrome.storage.sync.set({options: 
    {
      blinker:'default',                   // default or 1, 2, 3, 4, 5
      audio: false,                       // 
      audioLoop: false,                  //  
      audioNotification: 'default',     // default or 1, 2,
      defaultAlertTime: 5,             // in seconds
      recurentAlert: false,           //  
      alertTimerTimeLeft: true,      // 
      alertTimeStart: true,         // 
    }}
  );


  chrome.declarativeContent.onPageChanged.removeRules(undefined, function() {
    chrome.declarativeContent.onPageChanged.addRules([{
      conditions: [new chrome.declarativeContent.PageStateMatcher({
        pageUrl: {schemes: ['https', 'http']},
      })
      ],
          actions: [new chrome.declarativeContent.ShowPageAction()]
    }]);
  });
});

/*
(function performance_trick()
{

  let myAudio = new Audio(chrome.extension.getURL("res/ploop.ogg")); 
  myAudio.addEventListener('ended', function() {
      this.currentTime = 0;
      this.play();
  }, false);
  myAudio.play();
})();
*/


let getStorage = (async () => {
  while(window.extOptions === undefined){
    chrome.storage.sync.get('options', function(data) {
      console.log(data.options);
      window.extOptions = data.options;
    });
    await new Promise(resolve => setTimeout(resolve, 50));
  }
 })();


  var timer = function (callback, delay) {
    var id, started, remaining = delay, running;
  
    this.start = function() {
        running = true;
        started = new Date();
        id = setTimeout(callback, remaining);
    }
  
    this.pause = function() {
        running = false;
        clearTimeout(id);
        remaining -= new Date() - started;
    }

    this.stop  = function() {
      running = false;
      clearTimeout(id);
    }
  
    this.getTimeLeft = function() {
        if (running) {
            this.pause();
            this.start();
        }
  
        return remaining;
    }
  
    this.getStateRunning = function() {
        return running;
    }
  
    
    this.start();
    
  }
  
  

  var registerMyExWorker = () => {
 
    "use strict";
    
  
  
    function worker_function() {
     
      "use strict";
     
      let extPath="";
      let iconAnimInt;
      let options;
  
      self.addEventListener("message", e =>
      {
        if (e.data.msg === "start")
        {
         
          extPath = e.data.extPath;
          options = e.data.extOptions;

          importScripts(  extPath +"res/via/controller/object.js",
                          extPath +"res/via/controller/property.js",
                          extPath +"res/via/controller/controller.js");
      
          Via.postMessage = (data => self.postMessage(data));
          Start();
        }else if(e.data.msg === "stop"){
          Stop();
        }
        else
        {
          Via.OnMessage(e.data);
        }
      });
      
  
      
      function iconChangeDefault(d, extPath, iconSetting) {
      

        switch (iconSetting) {
          case 'value':
            
            break;
        
          default:
          iconAnimInt = setInterval(function() {
            setTimeout(function(){ d.getElementById("extalerticon").href =  extPath +"res/blinkers/frames/default/frame_0_delay-0.05s.gif"}, 50);
            setTimeout(function(){ d.getElementById("extalerticon").href =  extPath +"res/blinkers/frames/default/frame_1_delay-0.05s.gif"}, 50*2);
            setTimeout(function(){ d.getElementById("extalerticon").href =  extPath +"res/blinkers/frames/default/frame_2_delay-0.05s.gif"}, 50*3);
            setTimeout(function(){ d.getElementById("extalerticon").href =  extPath +"res/blinkers/frames/default/frame_3_delay-0.05s.gif"}, 50*4);
            setTimeout(function(){ d.getElementById("extalerticon").href =  extPath +"res/blinkers/frames/default/frame_4_delay-0.05s.gif"}, 50*5);
            setTimeout(function(){ d.getElementById("extalerticon").href =  extPath +"res/blinkers/frames/default/frame_5_delay-0.05s.gif"}, 50*6);
        
            }, 300);    
          break;
        }

      
      }
      
      function addIconTag(tabId, d, extPath){
        
  
      
        let link=d.createElement('link');
        link.rel="icon";
        link.id="extalerticon";
        link.type="image/png";
        link.href= extPath +"res/blinkers/frames/default/frame_0_delay-0.05s.gif";
        d.getElementsByTagName('head')[0].appendChild(link);
        iconChangeDefault(d, extPath);
      }
      
      async function Start()
      {
        const document = via.document;
        addIconTag( 2, via.document, extPath );
    
      }
  
      async function Stop(){
  
  
        clearInterval(iconAnimInt)
        self.close();
  
      }
  
  

      
      }
  
  
      var exGetFavicons = function(){
        let favicon = [];
        let nodeList = document.getElementsByTagName("link");
        for (var i = 0; i < nodeList.length; i++)
        {
            if((nodeList[i].getAttribute("rel") == "icon")||(nodeList[i].getAttribute("rel") == "shortcut icon"))
            {
              favicon.push(nodeList[i]);
            }
        }
        return favicon;        
      }
  
      window.extFoundFavvIcons = exGetFavicons();
  
      for (var i = 0; i < extFoundFavvIcons.length; i++){
        extFoundFavvIcons[i].parentElement.removeChild(extFoundFavvIcons[i]);
      }
  
  
      window.myExWorker = null;

      myExWorker = new Worker(URL.createObjectURL(new Blob(["("+ worker_function.toString()+")()"], {type: 'text/javascript'})));
    
      // Hook up Via's messages with the worker's postMessage bridge
      myExWorker.onmessage = (e => ViaReceiver.OnMessage(e.data));
      ViaReceiver.postMessage = (data => myExWorker.postMessage(data));

      // Start the worker
      myExWorker.postMessage({msg:"start", extPath:chrome.extension.getURL("/"), extOptions:window.extOptions });
  
  
   }


var alertTab = function(tabid, bgWorker){

    chrome.tabs.executeScript(tabid, {file: "res/via/receiver/receiver.js"}, function(){
  
      chrome.tabs.executeScript(
        tabid,
        //{code: 'document.body.style.backgroundColor = "' + color + '";'}
    
        { code: '('+ bgWorker.toString() + ')();',
                //'console.log(getFavicon()); '+   
                //'getFavicon(); ',
                runAt:"document_end" 
        }
        );
    
    });
  
  }



  var removeAlert = function(tabid){
  
      let preExitWorker = function(){
  
        let animicon = document.getElementById('extalerticon');
        animicon.parentElement.removeChild(animicon);
        console.log(extFoundFavvIcons);
        for (var i = 0; i < extFoundFavvIcons.length; i++){
          document.getElementsByTagName('head')[0].appendChild(extFoundFavvIcons[i]);
        }
  
      }
  
          chrome.tabs.executeScript(
            tabid,
            //{code: 'document.body.style.backgroundColor = "' + color + '";'}
     
            { code: 'if( myExWorker !== undefined ) { myExWorker.postMessage({msg:"stop"}); '+
                '('+ preExitWorker.toString() + ')(); }',
                    //'console.log(getFavicon()); '+   
                    //'getFavicon(); ',
                    runAt:"document_end" 
            }
            );
        
  
  }
  
  
  /*a = new timer(function() {
    // What ever
  }, 3000)
  */
  
  var tabsWithTimer = [];
  var mapTabswithTimer = new Map();
  var mapStartTimerQueue = new Map();
  let testT = undefined;
  
  chrome.tabs.onActivated.addListener(function(tab) {
    //alert('updated from background id '+ tabId);
    //console.log(mapTabswithTimer);
    //console.log(tab.tabId);
    if (mapTabswithTimer.has(tab.tabId)){
      if(mapStartTimerQueue.has(tab.tabId)){
        mapStartTimerQueue.delete(tab.tabId);
      }
      let tabTimer = mapTabswithTimer.get(tab.tabId);
      if(tabTimer.getTimeLeft() > 0) {
        console.log( "Timer was abruptly stoped ( "+ tabTimer.getTimeLeft() +"ms remaining) without triggering." )
      }
      tabTimer.stop();
      mapTabswithTimer.delete(tab.tabId);
      removeAlert(tab.tabId);
    }
    for (let mapValue of mapStartTimerQueue) {
      
      mapTabswithTimer.set(mapValue[0], new timer( () => {
        alertTab(mapValue[0], registerMyExWorker);
      },parseInt(window.extOptions.defaultAlertTime)*1000));
      
    }
    mapStartTimerQueue.clear();
    /*if( testT !== undefined ){
      console.log(mapTabswithTimer.get(testT).getStateRunning());
      console.log(mapTabswithTimer.get(testT).getTimeLeft());
    }*/


  
  });
  
  



 










/*
chrome.extension.onConnect.addListener(function(port) {
  console.log("Connected .....");
  port.onMessage.addListener(function(msg) {
        if( msg.setVar === true){


        }
  });
})

var myAudio = new Audio(chrome.runtime.getURL("path/to/file.mp3"));
myAudio.play();


*/


