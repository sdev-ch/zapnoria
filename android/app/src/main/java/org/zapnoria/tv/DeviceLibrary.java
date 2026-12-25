/* SPDX-License-Identifier: Apache-2.0 */
package org.zapnoria.tv;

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

/** App-private, authenticated, atomic storage. No credentials in logs or cloud backups. */
final class DeviceLibrary {
    private static final String ALIAS="zapnoria.library.v1";
    private static final int LIMIT=16*1024*1024;
    private final AtomicFile file;
    DeviceLibrary(Context context){file=new AtomicFile(new File(context.getNoBackupFilesDir(),"library.enc"));}
    private SecretKey key(boolean create)throws Exception{
        KeyStore store=KeyStore.getInstance("AndroidKeyStore");store.load(null);
        if(store.containsAlias(ALIAS))return (SecretKey)store.getKey(ALIAS,null);
        if(!create)throw new IllegalStateException("Missing library key");
        KeyGenerator gen=KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES,"AndroidKeyStore");
        gen.init(new KeyGenParameterSpec.Builder(ALIAS,KeyProperties.PURPOSE_ENCRYPT|KeyProperties.PURPOSE_DECRYPT).setBlockModes(KeyProperties.BLOCK_MODE_GCM).setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE).setKeySize(256).build());return gen.generateKey();
    }
    synchronized String load(){
        if(!file.getBaseFile().exists())return "";
        try{byte[] bytes=file.readFully();if(bytes.length<29||bytes.length>LIMIT+64||bytes[0]!=1)return null;
            Cipher c=Cipher.getInstance("AES/GCM/NoPadding");c.init(Cipher.DECRYPT_MODE,key(false),new GCMParameterSpec(128,Arrays.copyOfRange(bytes,1,13)));return new String(c.doFinal(bytes,13,bytes.length-13),StandardCharsets.UTF_8);
        }catch(Exception e){return null;}
    }
    synchronized boolean save(String payload){
        if(payload==null)return false;byte[] plain=payload.getBytes(StandardCharsets.UTF_8);if(plain.length>LIMIT)return false;
        FileOutputStream out=null;try{Cipher c=Cipher.getInstance("AES/GCM/NoPadding");c.init(Cipher.ENCRYPT_MODE,key(true));byte[] iv=c.getIV();if(iv.length!=12)return false;byte[] encrypted=c.doFinal(plain);out=file.startWrite();out.write(1);out.write(iv);out.write(encrypted);file.finishWrite(out);return true;}catch(Exception e){if(out!=null)file.failWrite(out);return false;}
    }
}
