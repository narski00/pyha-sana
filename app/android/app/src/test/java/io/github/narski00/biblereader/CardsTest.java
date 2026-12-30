package io.github.narski00.biblereader;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertNull;

import org.junit.Test;

/** The pure parts of the cards and of Hermeneus's files. The checksums were checked against Python's hashlib (Hermeneus's own test has the same). */
public class CardsTest {

    @Test
    public void checksumLikeAnki() throws Exception {
        assertEquals(2078367640L, CardsPlugin.fieldChecksum("λόγος"));
        assertEquals(2463288064L, CardsPlugin.fieldChecksum("<b>a</b> &amp; b"));
    }

    @Test
    public void filesOfHermeneus() {
        assertEquals("index.html", HermeneusClient.fileOf("/_herm/"));
        assertEquals("data/bible/lxx.txt", HermeneusClient.fileOf("/_herm/data/bible/lxx.txt"));
        assertNull(HermeneusClient.fileOf("/_herm/../app.js"));
        assertNull(HermeneusClient.fileOf("/index.html"));
        assertEquals("text/plain", HermeneusClient.type("data/bible/lxx.txt"));
        assertEquals(32, HermeneusClient.bytes("05128cd8a88ea53c813346443947606eb0a5cb08f7994e246fb8364c634ea076").length);
        assertEquals(-20, HermeneusClient.bytes("ec")[0]);
    }
}
