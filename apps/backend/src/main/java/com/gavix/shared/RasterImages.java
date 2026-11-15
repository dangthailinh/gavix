package com.gavix.shared;

import java.io.*;
import java.util.*;
import javax.imageio.ImageIO;

/** Bounded raster decoder shared by Studio and profile uploads. */
public final class RasterImages {
    public static final int LIMIT=2*1024*1024;
    private RasterImages() {}
    public record Image(String contentType,byte[] content) {}
    public static Image normalize(byte[] source) {
        if(source.length==0 || source.length>LIMIT) throw new ApiException(422,"IMAGE_TOO_LARGE");
        try(var input=ImageIO.createImageInputStream(new ByteArrayInputStream(source))) {
            var readers=ImageIO.getImageReaders(input);
            if(!readers.hasNext()) throw new ApiException(422,"IMAGE_FORMAT_UNSUPPORTED");
            var reader=readers.next();
            try {
                reader.setInput(input);
                String format=reader.getFormatName().toLowerCase(Locale.ROOT);
                if(!Set.of("png","jpeg","jpg").contains(format)) throw new ApiException(422,"IMAGE_FORMAT_UNSUPPORTED");
                int width=reader.getWidth(0),height=reader.getHeight(0);
                if(width<1 || height<1 || width>4096 || height>4096 || (long)width*height>8_000_000)
                    throw new ApiException(422,"IMAGE_DIMENSIONS_LIMIT");
                var decoded=reader.read(0);
                var output=new ByteArrayOutputStream();
                String target=format.equals("png")?"png":"jpeg";
                if(!ImageIO.write(decoded,target,output)) throw new ApiException(422,"IMAGE_FORMAT_UNSUPPORTED");
                byte[] normalized=output.toByteArray();
                if(normalized.length>LIMIT) throw new ApiException(422,"IMAGE_TOO_LARGE");
                return new Image("image/"+target,normalized);
            } finally { reader.dispose(); }
        } catch(IOException | IllegalArgumentException ex) { throw new ApiException(422,"IMAGE_FORMAT_UNSUPPORTED"); }
    }
}
