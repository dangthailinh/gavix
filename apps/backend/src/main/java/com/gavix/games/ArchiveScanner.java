package com.gavix.games;

import java.io.InputStream;

interface ArchiveScanner {
    /** Throws on malware, encrypted/oversize archives, transport failure or an indeterminate verdict. */
    void scan(InputStream stream, long bytes, String sha256);
}
