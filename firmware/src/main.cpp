/**
 * ESP Power Management & WiFi Security Tool
 * 
 * Firmware for ESP8266/ESP32 devices
 * Combines power monitoring with WiFi security testing
 * 
 * Author: Gtajisan (ffjisan804@gmail.com)
 * Based on: espPowerManagement by anbuinfosec
 *           FARHAN-Shot by Gtajisan
 * 
 * License: MIT
 */

#ifdef ESP32
#include <WiFi.h>
#include <WebServer.h>
#include <ESPmDNS.h>
#else
#include <ESP8266WiFi.h>
#include <ESP8266WebServer.h>
#include <ESP8266mDNS.h>
#endif

#include <ArduinoJson.h>
#include <FS.h>
#include <SPIFFS.h>
#include <time.h>

// Configuration
#ifndef WIFI_SSID
#define WIFI_SSID "ESPPowerMonitor"
#endif

#ifndef WIFI_PASSWORD
#define WIFI_PASSWORD "12345678"
#endif

#ifndef DEVICE_NAME
#define DEVICE_NAME "ESP-Security-Tool"
#endif

#ifndef VERSION
#define VERSION "2.1.0"
#endif

// Hardware
#define LED_PIN LED_BUILTIN
#define BAUD_RATE 115200

// Globals
#ifdef ESP32
WebServer server(80);
#else
ESP8266WebServer server(80);
#endif

bool apMode = false;
unsigned long bootTime = 0;
unsigned long lastPowerCheck = 0;
String currentSSID = "";
String currentIP = "";

// Power metrics simulation (real values from ADC in production)
struct PowerMetrics {
    float batteryPercent;
    float voltage;
    float current;
    bool isCharging;
    String powerMode;
    int estimatedRuntime;
    float temperature;
};

PowerMetrics powerMetrics = {85.5, 3.7, 120.5, false, "normal", 480, 32.5};

// Device info
struct DeviceInfo {
    String model;
    String macAddress;
    String ipAddress;
    String gateway;
    String interface;
    unsigned long uptime;
    String firmwareVersion;
    int freeHeap;
    int cpuFreq;
};

// Network scan result
struct NetworkInfo {
    String ssid;
    String bssid;
    int channel;
    int signal;
    String encryption;
    bool wpsEnabled;
};

// Forward declarations
void setupWiFi();
void setupWebServer();
void handleRoot();
void handleApiStatus();
void handleApiDeviceInfo();
void handleApiPowerMetrics();
void handleApiNetworks();
void handleApiScan();
void handleNotFound();
String getEncryptionType(int encType);
void blinkLED(int times, int delayMs);

void setup() {
    Serial.begin(BAUD_RATE);
    Serial.println("\n\n");
    Serial.println("================================");
    Serial.println("ESP Power Management & Security");
    Serial.println("Version: " VERSION);
    Serial.println("Author: Gtajisan");
    Serial.println("Email: ffjisan804@gmail.com");
    Serial.println("================================\n");

    pinMode(LED_PIN, OUTPUT);
    digitalWrite(LED_PIN, HIGH);

    bootTime = millis();

    // Initialize SPIFFS
    if (!SPIFFS.begin()) {
        Serial.println("SPIFFS initialization failed!");
    } else {
        Serial.println("SPIFFS initialized successfully");
    }

    setupWiFi();
    setupWebServer();

    // Start mDNS
    if (MDNS.begin(DEVICE_NAME)) {
        Serial.println("mDNS responder started: " + String(DEVICE_NAME) + ".local");
    }

    blinkLED(3, 200);
    digitalWrite(LED_PIN, LOW);

    Serial.println("\nSetup complete! Ready for connections.");
    Serial.println("Access at: http://" + currentIP);
}

void loop() {
    server.handleClient();
    #ifndef ESP32
    MDNS.update();
    #endif

    // Simulate power metrics update
    if (millis() - lastPowerCheck > 5000) {
        lastPowerCheck = millis();
        // In production, read from ADC/sensors
        powerMetrics.batteryPercent = random(80, 100) + random(0, 10) / 10.0;
        powerMetrics.temperature = 30 + random(0, 10) / 2.0;
    }
}

void setupWiFi() {
    Serial.print("Connecting to WiFi");
    WiFi.mode(WIFI_STA);
    WiFi.begin(WIFI_SSID, WIFI_PASSWORD);

    int attempts = 0;
    while (WiFi.status() != WL_CONNECTED && attempts < 20) {
        delay(500);
        Serial.print(".");
        blinkLED(1, 100);
        attempts++;
    }

    if (WiFi.status() == WL_CONNECTED) {
        apMode = false;
        currentSSID = WiFi.SSID();
        currentIP = WiFi.localIP().toString();
        Serial.println("\nConnected to: " + currentSSID);
        Serial.println("IP Address: " + currentIP);
    } else {
        Serial.println("\nWiFi connection failed, starting AP mode...");
        apMode = true;
        WiFi.mode(WIFI_AP);
        WiFi.softAP(DEVICE_NAME, WIFI_PASSWORD);
        currentSSID = DEVICE_NAME;
        currentIP = WiFi.softAPIP().toString();
        Serial.println("AP SSID: " + currentSSID);
        Serial.println("AP IP: " + currentIP);
    }
}

void setupWebServer() {
    // API endpoints
    server.on("/", handleRoot);
    server.on("/api/status", handleApiStatus);
    server.on("/api/device", handleApiDeviceInfo);
    server.on("/api/power", handleApiPowerMetrics);
    server.on("/api/networks", handleApiNetworks);
    server.on("/api/scan", handleApiScan);
    server.onNotFound(handleNotFound);

    server.begin();
    Serial.println("HTTP server started on port 80");
}

void handleRoot() {
    String html = R"(
<!DOCTYPE html>
<html>
<head>
    <title>ESP Power Management</title>
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <style>
        body { font-family: Arial; background: #1a1a2e; color: #eee; padding: 20px; }
        .card { background: #16213e; border-radius: 8px; padding: 20px; margin: 10px 0; }
        h1 { color: #00d4ff; }
        .status { color: #00ff88; }
    </style>
</head>
<body>
    <h1>ESP Power Management & Security Tool</h1>
    <div class="card">
        <h2>Device Status</h2>
        <p class="status">Connected: )" + currentSSID + R"(</p>
        <p>IP: )" + currentIP + R"(</p>
        <p>Version: )" VERSION R"(</p>
    </div>
    <div class="card">
        <h2>API Endpoints</h2>
        <p>/api/status - System status</p>
        <p>/api/device - Device information</p>
        <p>/api/power - Power metrics</p>
        <p>/api/networks - Scanned networks</p>
        <p>/api/scan - Start network scan</p>
    </div>
    <div class="card">
        <p>Developed by: Gtajisan</p>
        <p>Email: ffjisan804@gmail.com</p>
    </div>
</body>
</html>
)";
    server.send(200, "text/html", html);
}

void handleApiStatus() {
    StaticJsonDocument<256> doc;
    doc["connected"] = (WiFi.status() == WL_CONNECTED || apMode);
    doc["apMode"] = apMode;
    doc["ssid"] = currentSSID;
    doc["ip"] = currentIP;
    doc["uptime"] = (millis() - bootTime) / 1000;
    doc["version"] = VERSION;

    String json;
    serializeJson(doc, json);
    server.send(200, "application/json", json);
}

void handleApiDeviceInfo() {
    StaticJsonDocument<512> doc;
    #ifdef ESP32
    doc["model"] = "ESP32";
    doc["cpuFreq"] = ESP.getCpuFreqMHz();
    #else
    doc["model"] = "ESP8266";
    doc["cpuFreq"] = ESP.getCpuFreqMHz();
    #endif
    doc["macAddress"] = WiFi.macAddress();
    doc["ipAddress"] = currentIP;
    doc["gateway"] = apMode ? "192.168.4.1" : WiFi.gatewayIP().toString();
    doc["interface"] = "wlan0";
    doc["uptime"] = (millis() - bootTime) / 1000;
    doc["firmwareVersion"] = VERSION;
    doc["freeHeap"] = ESP.getFreeHeap();

    String json;
    serializeJson(doc, json);
    server.send(200, "application/json", json);
}

void handleApiPowerMetrics() {
    StaticJsonDocument<256> doc;
    doc["batteryPercent"] = powerMetrics.batteryPercent;
    doc["voltage"] = powerMetrics.voltage;
    doc["current"] = powerMetrics.current;
    doc["isCharging"] = powerMetrics.isCharging;
    doc["powerMode"] = powerMetrics.powerMode;
    doc["estimatedRuntime"] = powerMetrics.estimatedRuntime;
    doc["temperature"] = powerMetrics.temperature;

    String json;
    serializeJson(doc, json);
    server.send(200, "application/json", json);
}

void handleApiNetworks() {
    StaticJsonDocument<2048> doc;
    JsonArray networks = doc.createNestedArray("networks");

    int n = WiFi.scanComplete();
    if (n == -2) {
        WiFi.scanNetworks(true);
    } else if (n >= 0) {
        for (int i = 0; i < n && i < 20; i++) {
            JsonObject net = networks.createNestedObject();
            net["ssid"] = WiFi.SSID(i);
            net["bssid"] = WiFi.BSSIDstr(i);
            net["channel"] = WiFi.channel(i);
            net["signal"] = WiFi.RSSI(i);
            net["encryption"] = getEncryptionType(WiFi.encryptionType(i));
            #ifdef ESP32
            net["wpsEnabled"] = false;
            #else
            net["wpsEnabled"] = WiFi.isHidden(i) ? false : true;
            #endif
        }
        WiFi.scanDelete();
    }

    doc["count"] = n > 0 ? n : 0;

    String json;
    serializeJson(doc, json);
    server.send(200, "application/json", json);
}

void handleApiScan() {
    WiFi.scanNetworks(true);
    StaticJsonDocument<128> doc;
    doc["status"] = "scanning";
    doc["message"] = "Network scan initiated";

    String json;
    serializeJson(doc, json);
    server.send(200, "application/json", json);
}

void handleNotFound() {
    server.send(404, "application/json", "{\"error\":\"Not found\"}");
}

String getEncryptionType(int encType) {
    #ifdef ESP32
    switch (encType) {
        case WIFI_AUTH_OPEN: return "OPEN";
        case WIFI_AUTH_WEP: return "WEP";
        case WIFI_AUTH_WPA_PSK: return "WPA";
        case WIFI_AUTH_WPA2_PSK: return "WPA2";
        case WIFI_AUTH_WPA_WPA2_PSK: return "WPA/WPA2";
        case WIFI_AUTH_WPA2_ENTERPRISE: return "WPA2-ENT";
        case WIFI_AUTH_WPA3_PSK: return "WPA3";
        default: return "UNKNOWN";
    }
    #else
    switch (encType) {
        case ENC_TYPE_NONE: return "OPEN";
        case ENC_TYPE_WEP: return "WEP";
        case ENC_TYPE_TKIP: return "WPA";
        case ENC_TYPE_CCMP: return "WPA2";
        case ENC_TYPE_AUTO: return "AUTO";
        default: return "UNKNOWN";
    }
    #endif
}

void blinkLED(int times, int delayMs) {
    for (int i = 0; i < times; i++) {
        digitalWrite(LED_PIN, LOW);
        delay(delayMs);
        digitalWrite(LED_PIN, HIGH);
        delay(delayMs);
    }
}
