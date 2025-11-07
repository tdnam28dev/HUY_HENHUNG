#include <Arduino.h>
#include <LittleFS.h>
#include <ArduinoJson.h>

// Hàm xóa thẻ khỏi file theo id
bool removeCardById(String id) {
  File file = LittleFS.open("/cards.json", "r");
  if (!file) return false;
  String newContent = "";
  while (file.available()) {
    String line = file.readStringUntil('\n');
    StaticJsonDocument<128> doc;
    DeserializationError err = deserializeJson(doc, line);
    if (!err) {
      if (doc["id"].as<String>() != id) {
        newContent += line + "\n";
      }
    }
  }
  file.close();
  file = LittleFS.open("/cards.json", "w");
  if (!file) return false;
  file.print(newContent);
  file.close();
  return true;
}

void setup() {
  Serial.begin(115200);
  if (!LittleFS.begin()) {
    Serial.println("Lỗi khởi tạo LittleFS!");
    while (1);
  }
  Serial.println("LittleFS ready!");

  // Tạo và ghi từng thẻ lên từng dòng JSON
  File file = LittleFS.open("/cards.json", "w");
  if (!file) {
    Serial.println("Không tạo được file cards.json!");
  } else {
    StaticJsonDocument<128> doc1;
    doc1["id"] = "12345678";
    doc1["name"] = "Thẻ nhân viên";
    serializeJson(doc1, file); file.println();

    StaticJsonDocument<128> doc2;
    doc2["id"] = "87654321";
    doc2["name"] = "Thẻ khách";
    serializeJson(doc2, file); file.println();

    file.close();
    Serial.println("Đã ghi 2 thẻ vào file cards.json!");
  }

  // Đọc từng thẻ từ file (mỗi dòng là 1 thẻ JSON)
  file = LittleFS.open("/cards.json", "r");
  if (!file) {
    Serial.println("Không mở được file cards.json để đọc!");
  } else {
    Serial.println("Danh sách thẻ:");
    while (file.available()) {
      String line = file.readStringUntil('\n');
      StaticJsonDocument<128> docRead;
      DeserializationError err = deserializeJson(docRead, line);
      if (!err) {
        Serial.print("ID: "); Serial.print(docRead["id"].as<const char*>());
        Serial.print(" | Name: "); Serial.println(docRead["name"].as<const char*>());
      }
    }
    file.close();
  }

  // Thêm 1 thẻ mới vào file (append)
  file = LittleFS.open("/cards.json", "a");
  if (file) {
    StaticJsonDocument<128> doc3;
    doc3["id"] = "55555555";
    doc3["name"] = "Thẻ mới";
    serializeJson(doc3, file); file.println();
    file.close();
    Serial.println("Đã thêm thẻ mới vào file!");
  }

  // Xóa thẻ có id "87654321"
  if (removeCardById("87654321")) {
    Serial.println("Đã xóa thẻ có id 87654321!");
  } else {
    Serial.println("Xóa thẻ thất bại!");
  }

  // Đọc lại danh sách sau khi xóa
  file = LittleFS.open("/cards.json", "r");
  if (file) {
    Serial.println("Danh sách thẻ sau khi xóa:");
    while (file.available()) {
      String line = file.readStringUntil('\n');
      StaticJsonDocument<128> docRead2;
      DeserializationError err = deserializeJson(docRead2, line);
      if (!err) {
        Serial.print("ID: "); Serial.print(docRead2["id"].as<const char*>());
        Serial.print(" | Name: "); Serial.println(docRead2["name"].as<const char*>());
      }
    }
    file.close();
  }

  // Xóa file cards.json
  if (LittleFS.remove("/cards.json")) {
    Serial.println("Đã xóa file cards.json thành công!");
  } else {
    Serial.println("Xóa file cards.json thất bại!");
  }
}

void loop() {
  // Không làm gì
}
