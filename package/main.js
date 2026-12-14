/* Playlist MP3 Downloader for Myspoti.
 * Uses Internet Archive openly licensed recordings only.
 * Does not extract from YouTube/Spotify/Y2mate or bypass DRM.
 */
var IA_SEARCH = "https://archive.org/advancedsearch.php";
var IA_META = "https://archive.org/metadata/";
var ACCEPTED_LICENSES = [
 "creativecommons.org/publicdomain/zero/1.0",
 "creativecommons.org/publicdomain/mark/1.0",
 "creativecommons.org/licenses/by/4.0",
 "creativecommons.org/licenses/by-sa/4.0",
 "creativecommons.org/licenses/by/3.0",
 "creativecommons.org/licenses/by-sa/3.0"
];
function cleanText(v){return String(v||"").replace(/\\s+/g," ").trim();}
function normalise(v){return cleanText(v).toLowerCase().replace(/[^\\p{L}\\p{N}\\s]/gu," ").replace(/\\s+/g," ").trim();}
function licenceAllowed(m){
 var l=cleanText(m&&m.licenseurl).toLowerCase();
 return ACCEPTED_LICENSES.some(function(x){return l.indexOf(x)>=0;});
}
function durationFits(actual,wantedMs){
 if(!actual||!wantedMs)return false;
 var wanted=wantedMs/1000;
 return actual>=wanted-5&&actual<=wanted+15;
}
function fileIsMp3(f){
 return /\\.mp3$/i.test(String(f.name||""))||String(f.format||"").toLowerCase().indexOf("mp3")>=0;
}
function fileUrl(id,name){
 return "https://archive.org/download/"+encodeURIComponent(id)+"/"+encodeURIComponent(name);
}
function searchCandidates(track){
 var title=cleanText(track.title),artist=cleanText(track.artist);
 if(!title||!artist)return [];
 var q='mediatype:audio AND title:"'+title.replace(/["\\\\]/g," ")+'" AND creator:"'+artist.replace(/["\\\\]/g," ")+'"';
 var url=IA_SEARCH+"?"+myspoti.query({q:q,fl:"identifier,title,creator",rows:8,page:1,output:"json"});
 var response=myspoti.http.get(url,{timeout:10000});
 if(!response.ok)return [];
 var data=response.json();
 return data&&data.response&&Array.isArray(data.response.docs)?data.response.docs:[];
}
function getItem(id){
 var r=myspoti.http.get(IA_META+encodeURIComponent(id),{timeout:10000});
 return r.ok?r.json():null;
}
myspoti.provide("download-source",function(track){
 try{
  var candidates=searchCandidates(track);
  var wantedTitle=normalise(track.title),wantedArtist=normalise(track.artist),found=[];
  for(var i=0;i<candidates.length;i++){
   var c=candidates[i];
   if(!c||!c.identifier)continue;
   if(normalise(c.title).indexOf(wantedTitle)<0||normalise(c.creator).indexOf(wantedArtist)<0)continue;
   var item=getItem(c.identifier);
   if(!item||!item.metadata||!licenceAllowed(item.metadata))continue;
   var duration=Number(item.metadata.length||0);
   if(!durationFits(duration,track.durationMs))continue;
   var files=Array.isArray(item.files)?item.files:[];
   var mp3=files.filter(function(f){return f&&f.name&&fileIsMp3(f)&&String(f.source||"").toLowerCase()!=="metadata"&&(!Number(f.size)||Number(f.size)>=50000);});
   mp3.sort(function(a,b){return Number(b.size||0)-Number(a.size||0);});
   for(var j=0;j<mp3.length&&found.length<10;j++){
    found.push({url:fileUrl(c.identifier,mp3[j].name),format:"mp3",sizeHint:Number(mp3[j].size||0)||undefined,provider:"Internet Archive"});
   }
   if(found.length>=10)break;
  }
  return found.length?found:null;
 }catch(e){myspoti.log("Playlist MP3 Downloader: "+String(e));return null;}
});
