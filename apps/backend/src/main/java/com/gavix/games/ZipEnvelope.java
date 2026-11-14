package com.gavix.games;

import com.gavix.shared.ApiException;
import java.io.*;
import java.nio.*;
import java.nio.file.Path;

/** Bound the central directory before the ZIP library allocates an object per entry. No ZIP64/multipart in beta. */
final class ZipEnvelope {
    private ZipEnvelope() {}
    static void validate(Path path) throws IOException {
        try(var file=new RandomAccessFile(path.toFile(),"r")) {
            long length=file.length();
            if(length<22) throw new ApiException(422,"HTML5_CORRUPT_ARCHIVE");
            if(length>DriveProperties.MAX_FILE) reject();
            int tailSize=(int)Math.min(length,65557);
            byte[] tail=new byte[tailSize];file.seek(length-tailSize);file.readFully(tail);
            var end=ByteBuffer.wrap(tail).order(ByteOrder.LITTLE_ENDIAN);int position=-1;
            for(int p=tailSize-22;p>=0;p--) {
                if(end.getInt(p)==0x06054b50 && p+22+Short.toUnsignedInt(end.getShort(p+20))==tailSize) {position=p;break;}
            }
            if(position<0) throw new ApiException(422,"HTML5_CORRUPT_ARCHIVE");
            int count=Short.toUnsignedInt(end.getShort(position+10));
            long size=Integer.toUnsignedLong(end.getInt(position+12)),offset=Integer.toUnsignedLong(end.getInt(position+16));
            if(end.getShort(position+4)!=0 || end.getShort(position+6)!=0 || count<1 || count>2048
                    || Short.toUnsignedInt(end.getShort(position+8))!=count || size>4*1024*1024 || offset<4
                    || offset+size!=length-tailSize+position) reject();
            byte[] bytes=new byte[(int)size];file.seek(offset);file.readFully(bytes);
            var central=ByteBuffer.wrap(bytes).order(ByteOrder.LITTLE_ENDIAN);int cursor=0;long expanded=0;
            for(int n=0;n<count;n++) {
                if(cursor+46>bytes.length || central.getInt(cursor)!=0x02014b50) reject();
                long compressed=Integer.toUnsignedLong(central.getInt(cursor+20)),uncompressed=Integer.toUnsignedLong(central.getInt(cursor+24));
                int name=Short.toUnsignedInt(central.getShort(cursor+28)),extra=Short.toUnsignedInt(central.getShort(cursor+30)),comment=Short.toUnsignedInt(central.getShort(cursor+32));
                long local=Integer.toUnsignedLong(central.getInt(cursor+42));
                expanded+=uncompressed;
                if(name<1 || name>240 || extra>4096 || comment>1024 || local>=offset || central.getShort(cursor+34)!=0
                        || compressed>DriveProperties.MAX_FILE || uncompressed>SafeHtmlArchive.MAX_ENTRY
                        || expanded>SafeHtmlArchive.MAX_EXPANDED || uncompressed>Math.max(1,compressed)*100) reject();
                long next=(long)cursor+46+name+extra+comment;
                if(next>bytes.length) reject();
                // Check raw names before the ZIP library can normalize Windows separators.
                for(int i=cursor+46;i<cursor+46+name;i++)
                    if(bytes[i]=='\\') throw new ApiException(422,"HTML5_UNSAFE_PATH");
                cursor=(int)next;
            }
            if(cursor!=bytes.length) reject();
        }
    }
    private static void reject() {throw new ApiException(422,"HTML5_ARCHIVE_LIMIT");}
}
