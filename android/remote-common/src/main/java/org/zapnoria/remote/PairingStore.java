/* SPDX-License-Identifier: Apache-2.0 */
package org.zapnoria.remote;

import android.content.Context;
import android.security.keystore.KeyGenParameterSpec;
import android.security.keystore.KeyProperties;
import android.util.AtomicFile;
import java.io.File;
import java.io.FileOutputStream;
import java.nio.charset.StandardCharsets;
import java.security.KeyStore;
import java.util.Arrays;
import javax.crypto.Cipher;
import javax.crypto.KeyGenerator;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;

/** Local pairing credential, excluded from backup, encrypted and atomically replaced. */
public final class PairingStore {
 private static final String ALIAS="zapnoria.remote.pairing.v1";
 private final AtomicFile file;
 public PairingStore(Context context){file=new AtomicFile(new File(context.getNoBackupFilesDir(),"remote-pairing.enc"));}
 private SecretKey key(boolean create)throws Exception{
  KeyStore ks=KeyStore.getInstance("AndroidKeyStore");ks.load(null);
  if(ks.containsAlias(ALIAS))return (SecretKey)ks.getKey(ALIAS,null);
  if(!create)throw new IllegalStateException("Missing pairing key");
  KeyGenerator g=KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES,"AndroidKeyStore");
  g.init(new KeyGenParameterSpec.Builder(ALIAS,KeyProperties.PURPOSE_ENCRYPT|KeyProperties.PURPOSE_DECRYPT).setBlockModes(KeyProperties.BLOCK_MODE_GCM).setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE).setKeySize(256).build());return g.generateKey();
 }
 public synchronized String load(){
  if(!file.getBaseFile().exists())return null;
  try{byte[] bytes=file.readFully();if(bytes.length<29||bytes.length>512||bytes[0]!=1)return null;
   Cipher c=Cipher.getInstance("AES/GCM/NoPadding");c.init(Cipher.DECRYPT_MODE,key(false),new GCMParameterSpec(128,Arrays.copyOfRange(bytes,1,13)));
   return new String(c.doFinal(bytes,13,bytes.length-13),StandardCharsets.UTF_8);
  }catch(Exception e){return null;}
 }
 public synchronized boolean save(String payload){
  if(payload==null||payload.length()>128)return false;
  FileOutputStream out=null;
  try{Cipher c=Cipher.getInstance("AES/GCM/NoPadding");c.init(Cipher.ENCRYPT_MODE,key(true));byte[] iv=c.getIV();if(iv.length!=12)return false;
   byte[] encrypted=c.doFinal(payload.getBytes(StandardCharsets.UTF_8));out=file.startWrite();out.write(1);out.write(iv);out.write(encrypted);file.finishWrite(out);return true;
  }catch(Exception e){if(out!=null)file.failWrite(out);return false;}
 }
 public synchronized void clear(){file.delete();}
}
