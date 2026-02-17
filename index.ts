import { file } from "bun";

// Definisikan nama file di paling atas agar bisa diakses semua fungsi
const FILE_NAME = "notes.txt";
const newNote = "This is a new note.happy coding!\n";

//1 fungsi untuk menulis catatan ke dalam file
async function addNote(content: string) {
  try {
    const file = Bun.file(FILE_NAME);

    // Ambil isi lama jika ada
    const existingContent = (await file.exists()) ? await file.text() : "";

    // Tambahkan catatan baru (dengan timestamp agar lebih keren)
    const timestamp = new Date().toISOString();
    const formattedNote = `[${timestamp}] ${content}\n`;

    // Simpan kembali
    await Bun.write(FILE_NAME, existingContent + formattedNote);

    console.log("✅ Catatan berhasil disimpan!");
  } catch (error) {
    console.error("❌ Gagal menyimpan catatan:", error);
  }
}

// 2. Fungsi untuk membaca semua catatan
async function readNotes() {
  const file = Bun.file(FILE_NAME);
  if (await file.exists()) {
    const content = await file.text();
    console.log("\n--- DAFTAR CATATAN ---");
    // Menampilkan nomor baris agar mudah untuk dihapus nanti
    const lines = content.trim().split("\n");
    lines.forEach((line, index) => {
      console.log(`${index + 1}. ${line}`);
    });
  } else {
    console.log("\n📭 Belum ada catatan tersimpan.");
  }
}

// 3. Fungsi untuk menghapus catatan berdasarkan nomor baris
async function deleteNote(lineNumber: number) {
  try {
    const file = Bun.file(FILE_NAME);
    if (!(await file.exists())) return;

    const content = await file.text();
    const lines = content.trim().split("\n");

    if (lineNumber > 0 && lineNumber <= lines.length) {
      const removed = lines.splice(lineNumber - 1, 1);
      // Simpan kembali sisa barisnya, jangan lupa tambahkan newline di akhir
      await Bun.write(
        FILE_NAME,
        lines.join("\n") + (lines.length > 0 ? "\n" : ""),
      );
      console.log(`🗑️ Berhasil menghapus: ${removed}`);
    } else {
      console.log("❌ Nomor catatan tidak valid!");
    }
  } catch (error) {
    console.error("❌ Gagal menghapus catatan:", error);
  }
}

// UPDATE - Edit catatan
async function updateNote(number: number, newContent: string) {
  const file = Bun.file(FILE_NAME);

  if (!(await file.exists())) {
    console.log("Tidak ada file catatan");

    return;
  }

  const content = await file.text();
  const lines = content.trim().split("\n").filter(Boolean);

  if (number < 1 || number > lines.length) {
    console.log("❌ Nomor catatan tidak valid");
    return;
  }

  const timestamp = new Date().toLocaleString();
  lines[number - 1] = `[${timestamp}] ${newContent}`;

  await Bun.write(FILE_NAME, lines.join("\n") + "\n");
  console.log("✏️ Catatan berhasil diperbarui");
}

// Search Catatan
async function searchNote (keyword: string){
  const file = Bun.file(FILE_NAME);
  if (!(await file.exists())) {
    console.log("Tidak ada file catatan");
  return;
}

// 1. baca list
const content = await file.text();

// 2. pecah baris
const lines = content.trim().split("\n");

// 3. saring keyword
const results = lines.filter((line) => line.toLowerCase().includes(keyword.toLowerCase()));

//tampilkan output
if (results.length > 0) {
    console.log(`\n🔍 Menampilkan ${results.length} hasil untuk "${keyword}":`);
    results.forEach((res, i) => console.log(`${i + 1}. ${res}`));
  } else {
    console.log(`\n❌ Tidak ada catatan dengan kata kunci "${keyword}".`);
  }
}

// Ambil input dari terminal: bun run index.ts "isi catatan"
const command = Bun.argv[2];
const value = Bun.argv[3];
const extra = Bun.argv[4];

if (command === "list") {
  await readNotes();
} 
// 2. Cek perintah "update"
else if (command === "update") {
  if (!value || !extra) {
    console.log('⚠️ Contoh: bun run index.ts update 2 "isi baru"');
  } else {
    const num = parseInt(value);
    await updateNote(num, extra);
  }
} 
// 3. Cek perintah "delete" 
else if (command === "delete") {
  if (!value) {
    console.log('⚠️ Contoh: bun run index.ts delete 1');
  } else {
    await deleteNote(parseInt(value));
  }
} 

// 4. perintah search else if (command === "search") {
  else if (command === "search") {
  if (!value) {
    console.log('⚠️ Contoh: bun run index.ts search "keyword"');
  } else {
    await searchNote(value);  
  }
}

// 5. JIKA ADA INPUT TAPI BUKAN list/update/delete, MAKA TAMBAHKAN CATATAN
else if (command && command.trim() !== "") {
  await addNote(command);

} else {
  console.log(`DAILY NOTES - CLI`);
  console.log(`Perintah:`);
  console.log(` Tambah : bun run index.ts "isi catatan"`);
  console.log(` Lihat : bun run index.ts list`);
  console.log(` Edit : bun run index.ts update [nomor] "isi baru"`);
  console.log(` Hapus : bun run index.ts delete [nomor]`);
  console.log(` Cari : bun run index.ts search "keyword"`);
  }