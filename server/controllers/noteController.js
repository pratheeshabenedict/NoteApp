const Note = require("../models/Note");

exports.createNote = async (req, res) => {
  try {
    const { title, content, tags, isPinned } = req.body;
    
    
    const userId = req.user._id;
    
    console.log('Creating note for user:', userId); 

    if (!title || !content) {
      return res.status(400).json({ 
        success: false, 
        message: 'Title and content are required' 
      });
    }

    const newNote = new Note({ 
      title, 
      content, 
      tags: tags || [], 
      isPinned: isPinned || false, 
      userId 
    });
    
    const saved = await newNote.save();
    
    res.status(201).json({ 
      success: true, 
      data: saved 
    });
    
  } catch (error) {
    console.error('Create note error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to create note',
      error: error.message 
    });
  }
};

exports.getAllNotes = async (req, res) => {
  try {
    const userId = req.user._id;
    console.log('Getting notes for user:', userId); 
    
    const notes = await Note.find({ userId }).sort({ createdAt: -1 });
    
    res.json({ 
      success: true, 
      count: notes.length,
      data: notes 
    });
    
  } catch (error) {
    console.error('Get all notes error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch notes',
      error: error.message 
    });
  }
};

exports.getNote = async (req, res) => {
  try {
    const userId = req.user._id;
    const noteId = req.params.id;
    
    console.log('Getting note:', noteId, 'for user:', userId); 
    
    const note = await Note.findOne({ _id: noteId, userId });
    
    if (!note) {
      return res.status(404).json({ 
        success: false, 
        message: "Note not found" 
      });
    }
    
    res.json({ 
      success: true, 
      data: note 
    });
    
  } catch (error) {
    console.error('Get note error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch note',
      error: error.message 
    });
  }
};

exports.updateNote = async (req, res) => {
  try {
    const userId = req.user._id;
    const noteId = req.params.id;
    
    console.log('Updating note:', noteId, 'for user:', userId); 
    
    const note = await Note.findOneAndUpdate(
      { _id: noteId, userId },
      req.body,
      { new: true, runValidators: true }
    );
    
    if (!note) {
      return res.status(404).json({ 
        success: false, 
        message: "Note not found" 
      });
    }
    
    res.json({ 
      success: true, 
      data: note 
    });
    
  } catch (error) {
    console.error('Update note error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to update note',
      error: error.message 
    });
  }
};

exports.deleteNote = async (req, res) => {
  try {
    const userId = req.user._id;
    const noteId = req.params.id;
    
    console.log('Deleting note:', noteId, 'for user:', userId); 
    
    const deleted = await Note.findOneAndDelete({ _id: noteId, userId });
    
    if (!deleted) {
      return res.status(404).json({ 
        success: false, 
        message: "Note not found" 
      });
    }
    
    res.json({ 
      success: true, 
      message: "Note deleted successfully",
      data: deleted 
    });
    
  } catch (error) {
    console.error('Delete note error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to delete note',
      error: error.message 
    });
  }
};