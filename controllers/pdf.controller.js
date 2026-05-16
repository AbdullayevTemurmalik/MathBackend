const { Pdf } = require("../model/pdfSchema");
const pdfParse = require("pdf-parse");
const fs = require("fs");

//  ----------------Upload PDF and Extract Questions-----------------

const uploadPdf = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: "PDF fayl yuklanmadi" });
    }

    const dataBuffer = fs.readFileSync(req.file.path);
    const data = await pdfParse(dataBuffer);
    
    const text = data.text;
    const questions = [];
    
    // Savollarni ajratish mantiqi - yanada kuchliroq regex
    const questionBlocks = text.split(/\n(?=\d+[\.\)])/); 
    
    questionBlocks.forEach((block) => {
      // Regex: Savol raqami, matni va A, B, C, D variantlarini qidiradi
      const qMatch = block.match(/(\d+)[\.\)]\s+(.+?)\s+A[\.\)]\s+(.+?)\s+B[\.\)]\s+(.+?)\s+C[\.\)]\s+(.+?)\s+D[\.\)]\s+(.+)/s);
      
      if (qMatch && qMatch[2] && qMatch[3] && qMatch[4] && qMatch[5] && qMatch[6]) {
        questions.push({
          text: qMatch[2].trim(),
          options: [
            { label: "A", text: qMatch[3].trim() },
            { label: "B", text: qMatch[4].trim() },
            { label: "C", text: qMatch[5].trim() },
            { label: "D", text: qMatch[6].split(/\n/)[0].trim() },
          ],
          correct_answer: "A", 
        });
      }
    });

    if (questions.length === 0) {
      return res.status(400).json({
        success: false,
        message: "PDF-dan birorta ham savol ajratib bo'lmadi. Formatni tekshiring.",
      });
    }

    const newPdf = new Pdf({
      title: req.body.title || req.file.originalname,
      file_path: req.file.path,
      questions: questions,
      total_questions: questions.length,
    });

    await newPdf.save();

    return res.status(201).json({
      success: true,
      message: "PDF muvaffaqiyatli yuklandi va savollar ajratildi",
      data: newPdf,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Ichki server xatoligi: " + error.message,
    });
  }
};

//  ----------------Get All PDFs-----------------

const getPdfs = async (req, res) => {
  try {
    const pdfs = await Pdf.find().select("-questions");
    res.json({
      success: true,
      message: "PDF-lar ro'yxati",
      innerData: pdfs,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Ichki server xatoligi" });
  }
};

//  ----------------Get PDF by ID-----------------

const getPdfById = async (req, res) => {
  try {
    const pdf = await Pdf.findById(req.params.id);
    if (!pdf) return res.status(404).json({ success: false, message: "Topilmadi" });
    res.json({ success: true, data: pdf });
  } catch (error) {
    res.status(500).json({ success: false, message: "Ichki server xatoligi" });
  }
};

//  ----------------Delete PDF-----------------
const deletePdf = async (req, res) => {
  try {
    const pdf = await Pdf.findByIdAndDelete(req.params.id);
    if (!pdf) return res.status(404).json({ success: false, message: "Topilmadi" });
    
    if (pdf.file_path && fs.existsSync(pdf.file_path)) {
      fs.unlinkSync(pdf.file_path);
    }
    
    res.json({ success: true, message: "PDF muvaffaqiyatli o'chirildi" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Ichki server xatoligi" });
  }
};

module.exports = {
  uploadPdf,
  getPdfs,
  getPdfById,
  deletePdf,
};
