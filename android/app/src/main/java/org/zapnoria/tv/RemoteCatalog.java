/* SPDX-License-Identifier: Apache-2.0 */
package org.zapnoria.tv;
import org.json.*;
import java.util.*;
import org.zapnoria.remote.RemoteProtocol;
/** Immutable metadata-only library. IDs stay on the TV. */
final class RemoteCatalog {
 static final int PAGE=40;
 final String revision=RemoteProtocol.randomHex();
 final List<Entry> rows;
 static final class Entry {final String id,name,group,kind;Entry(String i,String n,String g,String k){id=i;name=n;group=g;kind=k;}}
 private RemoteCatalog(List<Entry> r){rows=Collections.unmodifiableList(r);}
 static RemoteCatalog empty(){return new RemoteCatalog(new ArrayList<>());}
 static RemoteCatalog parse(String raw)throws JSONException{
  JSONArray array=new JSONArray(raw);if(array.length()>20000)throw new JSONException("too many entries");List<Entry> out=new ArrayList<>();
  for(int i=0;i<array.length();i++){JSONObject o=array.getJSONObject(i);String id=o.optString("id");if(id.isEmpty()||id.length()>160)continue;String k=o.optString("kind");if(!"radio".equals(k)&&!"tv".equals(k))continue;out.add(new Entry(id,display(o.optString("name"),100),display(o.optString("group"),60),k));}
  return new RemoteCatalog(out);
 }
 private static String display(String s,int max){s=s.replaceAll("(?i)(?:https?|rtsp|ftp)://\\S+","[link]").replaceAll("[\\p{Cntrl}\\p{Cf}]"," ");return s.length()>max?s.substring(0,max):s;}
 String page(int offset,String current){try{int from=Math.min(Math.max(0,offset),rows.size()),end=Math.min(rows.size(),from+PAGE);JSONArray data=new JSONArray();for(int i=from;i<end;i++){Entry e=rows.get(i);data.put(new JSONObject().put("n",i).put("name",e.name).put("group",e.group).put("kind",e.kind).put("active",e.id.equals(current)));}return new JSONObject().put("revision",revision).put("total",rows.size()).put("next",end).put("rows",data).toString();}catch(JSONException e){return "{}";}}
 String resolve(String rev,int index){return revision.equals(rev)&&index>=0&&index<rows.size()?rows.get(index).id:null;}
}
