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
      audioNotification: 'default',     // default or 1, 2, 3, 4, 5
      defaultAlertTime: 5,           // in seconds
      recurentAlert: true,            //  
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
    var id, started, remaining = delay, running, initialDelay=delay;
  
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
    
    this.getInitialDelay = function() {
      return initialDelay;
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
      let audioInterval;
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
          case '1':
          iconAnimInt = setInterval(function() {
            setTimeout(function(){ d.getElementById("extalerticon").href =  extPath + "res/blinkers/frames/1/frame_0_delay-0.01s.gif"}, 50);
            setTimeout(function(){ d.getElementById("extalerticon").href =  extPath + "res/blinkers/frames/1/frame_1_delay-0.01s.gif"}, 50*2);
            setTimeout(function(){ d.getElementById("extalerticon").href =  extPath + "res/blinkers/frames/1/frame_2_delay-0.01s.gif"}, 50*3);
            setTimeout(function(){ d.getElementById("extalerticon").href =  extPath + "res/blinkers/frames/1/frame_3_delay-0.01s.gif"}, 50*4);
            setTimeout(function(){ d.getElementById("extalerticon").href =  extPath + "res/blinkers/frames/1/frame_4_delay-0.01s.gif"}, 50*5);
            setTimeout(function(){ d.getElementById("extalerticon").href =  extPath + "res/blinkers/frames/1/frame_5_delay-0.01s.gif"}, 50*6);
            setTimeout(function(){ d.getElementById("extalerticon").href =  extPath + "res/blinkers/frames/1/frame_6_delay-0.01s.gif"}, 50*7);
            }, 350);    
          break;
          case '2':
          iconAnimInt = setInterval(function() {
            setTimeout(function(){ d.getElementById("extalerticon").href =  extPath + "res/blinkers/frames/2/frame_0_delay-0.15s.gif"}, 150);
            setTimeout(function(){ d.getElementById("extalerticon").href =  extPath + "res/blinkers/frames/2/frame_1_delay-0.15s.gif"}, 150*2);        
            }, 300);  
          break;
          case '3':
          iconAnimInt = setInterval(function() {
            setTimeout(function(){ d.getElementById("extalerticon").href =  extPath + "res/blinkers/frames/3/frame_0_delay-0.1s.gif"}, 100);
            setTimeout(function(){ d.getElementById("extalerticon").href =  extPath + "res/blinkers/frames/3/frame_1_delay-0.1s.gif"}, 100*2);        
            }, 60);  
          break;
          case '4':
          iconAnimInt = setInterval(function() {
            setTimeout(function(){ d.getElementById("extalerticon").href =  extPath + "res/blinkers/frames/4/frame_0_delay-0.6s.gif"}, 600);
            setTimeout(function(){ d.getElementById("extalerticon").href =  extPath + "res/blinkers/frames/4/frame_1_delay-0.6s.gif"}, 600*2);        
            }, 1200);  
          break;
          case '5':
          iconAnimInt = setInterval(function() {
            setTimeout(function(){ d.getElementById("extalerticon").href =  extPath + "res/blinkers/frames/5/frame_0_delay-0.17s.gif"}, 200);
            setTimeout(function(){ d.getElementById("extalerticon").href =  extPath + "res/blinkers/frames/5/frame_1_delay-0.17s.gif"}, 200*2);
            setTimeout(function(){ d.getElementById("extalerticon").href =  extPath + "res/blinkers/frames/5/frame_2_delay-0.17s.gif"}, 200*3);
            setTimeout(function(){ d.getElementById("extalerticon").href =  extPath + "res/blinkers/frames/5/frame_3_delay-0.17s.gif"}, 200*4);
            setTimeout(function(){ d.getElementById("extalerticon").href =  extPath + "res/blinkers/frames/5/frame_4_delay-0.17s.gif"}, 200*5);
            setTimeout(function(){ d.getElementById("extalerticon").href =  extPath + "res/blinkers/frames/5/frame_5_delay-0.17s.gif"}, 200*6);
            }, 1200);    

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
      
      function addIconTag(tabId, d, extPath, iconSetting){
        
  
      
        let link=d.createElement('link');
        link.rel="icon";
        link.id="extalerticon";
        link.type="image/png";
        
        switch (iconSetting) {
          case '1':
            link.href= extPath +"res/blinkers/frames/1/frame_0_delay-0.01s.gif";  
            break;
          case '2':
            link.href= extPath +"res/blinkers/frames/2/frame_0_delay-0.15s.gif";  
            break;
          case '3':
            link.href= extPath +"res/blinkers/frames/3/frame_0_delay-0.1s.gif";  
            break;
          case '4':
            link.href= extPath +"res/blinkers/frames/4/frame_0_delay-0.6s.gif";  
            break;
          case '5':
            link.href= extPath +"res/blinkers/frames/5/frame_0_delay-0.17s.gif";  
            break;
          default:
            link.href= extPath +"res/blinkers/frames/default/frame_0_delay-0.05s.gif";  
            break;
        }
        d.getElementsByTagName('head')[0].appendChild(link);
        iconChangeDefault(d, extPath, iconSetting);
      }

      function playTheAlert(extPath, options){

        let audioPartialPath;


        switch (options.audioNotification) {
          case "1":
            audioPartialPath = "res/sounds/1.wav";
            break;
          case "2":
            audioPartialPath = "res/sounds/2.m4a";
            break;
          case "3":
            audioPartialPath = "res/sounds/3.ogg";
            break;
          case "4":
            audioPartialPath = "res/sounds/4.ogg";
            break;
          case "5":
            audioPartialPath = "res/sounds/5.ogg";
            break;
          default:
            audioPartialPath = "res/sounds/default.wav";
            break;
        }

        let alertPath = extPath +  audioPartialPath;
        let myAudio = new Audio(alertPath);
        myAudio.play();

        if(options.audioLoop){
          setTimeout(() => {
            AudioAlertLoop(alertPath);
          }, 3500);
        }
      }


      function AudioAlertLoop(audioSoundPath){
        audioInterval = setInterval(function() {
          new Audio(audioSoundPath).play();
        },3500);
      }

      
      async function Start()
      {
        const document = via.document;
        addIconTag( 2, via.document, extPath, options.blinker);
        if(options.audio){
          playTheAlert(extPath, options);
        }
      }
  
      async function Stop(){
  
  
        clearInterval(iconAnimInt)
        if(audioInterval !== null || audioInterval !== undefined){
          clearInterval(audioInterval);
        }
        // Close is depreciated but is the easeast way to do some cleanup when the worker will be closed
        // Also since this is a chrome extension the javascript only needs to be supported by Chrome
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
      myExWorker.postMessage({msg:"start", extPath:chrome.extension.getURL("/"), extOptions:window.extTabTimerOptions });
  
  
   }


var alertTab = function(tabid, bgWorker){

    chrome.tabs.executeScript(tabid, {file: "res/via/receiver/receiver.js"}, function(){
  
      chrome.tabs.executeScript(
        tabid,
        //{code: 'document.body.style.backgroundColor = "' + color + '";'}
    
        { code: 'window.extTabTimerOptions = ' + JSON.stringify(window.extOptions) + ';'+
                '('+ bgWorker.toString() + ')();',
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
        if(animicon){
          animicon.parentElement.removeChild(animicon);
        }


       //let checkfavIconUrl = window.location.protocol + "//" + window.location.hostname + ""

       var image = new Image();
       image.onload = function() {
           //  FavIcon Exists
             if( extFoundFavvIcons.length === 0){

               let link=document.createElement('link');
               link.rel="icon";
               link.type="image/png";
               link.href= "/favicon.ico";
               document.getElementsByTagName('head')[0].appendChild(link);
 
             }
  
       }

       image.onerror = function() {
           // No FavIcon at /favicon.ico

        }

        image.src = "/favicon.ico";

        console.log(extFoundFavvIcons);
        for (var i = 0; i < extFoundFavvIcons.length; i++){
          document.getElementsByTagName('head')[0].appendChild(extFoundFavvIcons[i]);
        }
      
      }

          let cromeCode = 'if( myExWorker !== undefined ) { myExWorker.postMessage({msg:"stop"}); ';
          cromeCode +=  '('+ preExitWorker.toString() + ')(); }';
         
          chrome.tabs.executeScript(
            tabid,
            //{code: 'document.body.style.backgroundColor = "' + color + '";'}
     
            { code:  cromeCode,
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

    for (let mapValue of mapStartTimerQueue) {
      
      mapTabswithTimer.set(mapValue[0], new timer( () => {
        alertTab(mapValue[0], registerMyExWorker);
      },mapValue[1]));
      
    }
    mapStartTimerQueue.clear();

    if (mapTabswithTimer.has(tab.tabId)){

      let tabTimer = mapTabswithTimer.get(tab.tabId);
      if(tabTimer.getTimeLeft() > 0) {
        console.log( "Timer was abruptly stoped ( "+ tabTimer.getTimeLeft() +"ms remaining) without triggering." )
      }
      tabTimer.stop();
      mapTabswithTimer.delete(tab.tabId);
      removeAlert(tab.tabId);
      console.log(tabTimer.getInitialDelay());
      if(window.extOptions.recurentAlert){
        mapStartTimerQueue.set(tab.tabId, tabTimer.getInitialDelay());
      }
    }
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


