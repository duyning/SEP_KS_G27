package org.hlrcs.document.storage;

public interface DocumentObjectStorage {
    record StoredObject(String provider, String storageKey, String sha256, long sizeBytes) {}

    String providerName();

    StoredObject putImmutable(String categoryFolder, String extension, byte[] bytes);

    byte[] get(String storageKey);

    boolean exists(String storageKey);
}
