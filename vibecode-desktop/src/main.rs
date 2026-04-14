use eframe::egui;
use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use std::sync::Mutex;

#[allow(dead_code)]
static BROWSER_STATE: Mutex<String> = Mutex::new(String::new());

#[derive(Default, Serialize, Deserialize)]
pub struct VibeCodeState {
    pub setup_completed: bool,
    pub username: String,
    pub hostname: String,
    pub theme: String,
    pub wallpaper: String,
    pub windows: Vec<Window>,
    pub focused_window: Option<usize>,
    pub filesystem: FileSystem,
    pub setup_step: usize,
    pub browser_url: String,
    pub search_query: String,
}

#[derive(Default, Serialize, Deserialize, Clone)]
pub struct Window {
    pub id: u64,
    pub title: String,
    pub app: String,
    pub width: f32,
    pub height: f32,
    pub minimized: bool,
    pub maximized: bool,
}

#[derive(Default, Serialize, Deserialize)]
pub struct FileSystem {
    pub cwd: String,
    pub files: HashMap<String, FileNode>,
}

#[derive(Default, Serialize, Deserialize, Clone)]
pub struct FileNode {
    pub name: String,
    pub is_dir: bool,
    pub content: String,
    pub children: Vec<String>,
}

impl VibeCodeState {
    fn new() -> Self {
        let mut fs = FileSystem::default();
        fs.cwd = "/home/vibecode".to_string();

        fs.files.insert(
            "/home/vibecode".to_string(),
            FileNode {
                name: "vibecode".to_string(),
                is_dir: true,
                content: String::new(),
                children: vec![
                    "Desktop".to_string(),
                    "Documents".to_string(),
                    "Downloads".to_string(),
                ],
            },
        );

        fs.files.insert(
            "/home/vibecode/Desktop".to_string(),
            FileNode {
                name: "Desktop".to_string(),
                is_dir: true,
                content: String::new(),
                children: vec!["welcome.txt".to_string()],
            },
        );

        fs.files.insert(
            "/home/vibecode/Desktop/welcome.txt".to_string(),
            FileNode {
                name: "welcome.txt".to_string(),
                is_dir: false,
                content: "Welcome to VibeCode OS!".to_string(),
                children: vec![],
            },
        );

        fs.files.insert(
            "/home/vibecode/Documents".to_string(),
            FileNode {
                name: "Documents".to_string(),
                is_dir: true,
                content: String::new(),
                children: vec!["notes.txt".to_string()],
            },
        );

        fs.files.insert(
            "/home/vibecode/Documents/notes.txt".to_string(),
            FileNode {
                name: "notes.txt".to_string(),
                is_dir: false,
                content: "My notes...".to_string(),
                children: vec![],
            },
        );

        fs.files.insert(
            "/home/vibecode/Downloads".to_string(),
            FileNode {
                name: "Downloads".to_string(),
                is_dir: true,
                content: String::new(),
                children: vec![],
            },
        );

        VibeCodeState {
            setup_completed: false,
            username: "vibecode".to_string(),
            hostname: "vibecode".to_string(),
            theme: "dark".to_string(),
            wallpaper: "gradient1".to_string(),
            windows: vec![],
            focused_window: None,
            filesystem: fs,
            setup_step: 0,
            browser_url: "https://google.com".to_string(),
            search_query: String::new(),
        }
    }

    fn load() -> Self {
        if let Some(data) = dirs::config_dir()
            .and_then(|p| std::fs::read_to_string(p.join("vibecode/config.json")).ok())
        {
            serde_json::from_str(&data).unwrap_or_default()
        } else {
            Self::new()
        }
    }

    fn save(&self) {
        if let Some(dir) = dirs::config_dir() {
            let _ = std::fs::create_dir_all(dir.join("vibecode"));
            if let Ok(data) = serde_json::to_string_pretty(self) {
                let _ = std::fs::write(dir.join("vibecode/config.json"), data);
            }
        }
    }
}

fn main() -> eframe::Result<()> {
    let options = eframe::NativeOptions {
        viewport: egui::ViewportBuilder::default()
            .with_inner_size([1280.0, 800.0])
            .with_min_inner_size([800.0, 600.0]),
        ..Default::default()
    };

    eframe::run_native(
        "VibeCode OS",
        options,
        Box::new(|_cc| Ok(Box::new(VibeCodeApp::new()))),
    )
}

struct VibeCodeApp {
    state: VibeCodeState,
    window_counter: u64,
    start_menu_open: bool,
}

impl VibeCodeApp {
    fn new() -> Self {
        let state = VibeCodeState::load();
        VibeCodeApp {
            state,
            window_counter: 100,
            start_menu_open: false,
        }
    }
}

impl eframe::App for VibeCodeApp {
    fn update(&mut self, ctx: &egui::Context, _frame: &mut eframe::Frame) {
        if !self.state.setup_completed {
            self.show_setup_wizard(ctx);
            return;
        }

        self.show_desktop(ctx);
    }

    fn save(&mut self, _storage: &mut dyn eframe::Storage) {
        self.state.save();
    }
}

impl VibeCodeApp {
    fn show_setup_wizard(&mut self, ctx: &egui::Context) {
        egui::CentralPanel::default().show(ctx, |ui| {
            ui.heading("Welcome to VibeCode OS");
            ui.separator();

            match self.state.setup_step {
                0 => {
                    ui.label("Let's set up your system.");
                    ui.label("");
                    ui.label("Press Continue to begin.");
                    if ui.button("Continue").clicked() {
                        self.state.setup_step = 1;
                    }
                }
                1 => {
                    ui.heading("Create Your Account");
                    ui.label("");
                    ui.label("Username:");
                    ui.text_edit_singleline(&mut self.state.username);
                    ui.label("Hostname:");
                    ui.text_edit_singleline(&mut self.state.hostname);
                    ui.label("");
                    if ui.button("Continue").clicked() {
                        self.state.setup_step = 2;
                    }
                }
                2 => {
                    ui.heading("Choose Your Theme");
                    ui.label("");

                    let mut theme_dark = self.state.theme == "dark";
                    let mut theme_light = self.state.theme == "light";

                    ui.horizontal(|ui| {
                        ui.radio_value(&mut theme_dark, true, "Dark");
                        ui.radio_value(&mut theme_light, true, "Light");
                    });

                    if theme_dark {
                        self.state.theme = "dark".to_string();
                    }
                    if theme_light {
                        self.state.theme = "light".to_string();
                    }

                    ui.label("");
                    ui.label("Wallpaper:");

                    let mut wp = self.state.wallpaper.clone();

                    ui.radio_value(&mut wp, "gradient1".to_string(), "Purple Sunset");
                    ui.radio_value(&mut wp, "gradient2".to_string(), "Ocean Blue");
                    ui.radio_value(&mut wp, "gradient3".to_string(), "Forest Green");
                    ui.radio_value(&mut wp, "gradient4".to_string(), "Fire Red");
                    ui.radio_value(&mut wp, "gradient5".to_string(), "Northern Lights");

                    self.state.wallpaper = wp;

                    if ui.button("Continue").clicked() {
                        self.state.setup_step = 3;
                    }
                }
                3 => {
                    ui.heading("System Configuration");
                    ui.label("");
                    ui.label("CPU: VibeCode Core i9-14900K @ 5.8GHz");
                    ui.label("Memory: 32 GB DDR5");
                    ui.label("Storage: 2 TB NVMe SSD");
                    ui.label("GPU: VibeCode RTX 5090");
                    ui.label("");

                    if ui.button("Finish Setup").clicked() {
                        self.state.setup_completed = true;
                        self.state.save();
                    }
                }
                _ => {}
            }

            ui.with_layout(egui::Layout::bottom_up(egui::Align::Center), |ui| {
                ui.label(format!("Step {}/3", self.state.setup_step + 1));
            });
        });
    }

    fn show_desktop(&mut self, ctx: &egui::Context) {
        egui::TopBottomPanel::top("taskbar")
            .default_height(48.0)
            .show(ctx, |ui| {
                ui.horizontal(|ui| {
                    if ui.button("⊞").clicked() {
                        self.start_menu_open = !self.start_menu_open;
                    }
                    ui.separator();
                    for window in &self.state.windows {
                        let icon = match window.app.as_str() {
                            "Terminal" => "⌨",
                            "Files" => "📁",
                            "Calculator" => "🔢",
                            "Settings" => "⚙",
                            "Task Manager" => "📊",
                            "Browser" => "🌐",
                            "App Store" => "🛒",
                            _ => "📄",
                        };
                        if ui.button(icon).clicked() {
                            self.state.focused_window = Some(
                                self.state
                                    .windows
                                    .iter()
                                    .position(|w| w.id == window.id)
                                    .unwrap_or(0),
                            );
                        }
                    }
                    ui.with_layout(egui::Layout::right_to_left(egui::Align::Center), |ui| {
                        ui.label("🔋");
                        ui.label("📶");
                        ui.label("🔔");
                    });
                });
            });

        egui::CentralPanel::default().show(ctx, |ui| {
            let bg_color = match self.state.wallpaper.as_str() {
                "gradient1" => egui::Color32::from_rgb(0x66, 0x7e, 0xea),
                "gradient2" => egui::Color32::from_rgb(0x11, 0x99, 0x8e),
                "gradient3" => egui::Color32::from_rgb(0xee, 0x09, 0x79),
                "gradient4" => egui::Color32::from_rgb(0x4f, 0xac, 0xfe),
                "gradient5" => egui::Color32::from_rgb(0x43, 0xe9, 0x7b),
                _ => egui::Color32::from_rgb(0x66, 0x7e, 0xea),
            };

            let rect = ui.max_rect();
            ui.painter().rect_filled(rect, 0.0, bg_color);

            ui.vertical(|ui| {
                ui.add_space(20.0);
                ui.horizontal(|ui| {
                    ui.add_space(20.0);
                    ui.vertical(|ui| {
                        if ui.button("⌨ Terminal").clicked() {
                            self.open_app("Terminal".to_string());
                        }
                        if ui.button("📁 Files").clicked() {
                            self.open_app("Files".to_string());
                        }
                        if ui.button("⚙ Settings").clicked() {
                            self.open_app("Settings".to_string());
                        }
                        if ui.button("🌐 Browser").clicked() {
                            self.open_app("Browser".to_string());
                        }
                    });
                    ui.add_space(40.0);
                    ui.vertical(|ui| {
                        if ui.button("🔢 Calculator").clicked() {
                            self.open_app("Calculator".to_string());
                        }
                        if ui.button("📊 Task Manager").clicked() {
                            self.open_app("Task Manager".to_string());
                        }
                        if ui.button("🛒 App Store").clicked() {
                            self.open_app("App Store".to_string());
                        }
                    });
                });
            });
        });

        let window_count = self.state.windows.len();
        for i in 0..window_count {
            self.show_window(ctx, i);
        }

        if self.start_menu_open {
            self.show_start_menu(ctx);
        }
    }

    fn show_window(&mut self, ctx: &egui::Context, index: usize) {
        let window_clone = self.state.windows.get(index).cloned();
        if let Some(window) = window_clone {
            egui::Window::new(&window.title)
                .resizable(true)
                .title_bar(true)
                .collapsible(true)
                .open(&mut true)
                .show(ctx, |ui| {
                    self.show_app_content(ui, &window.app);
                });
        }
    }

    fn show_app_content(&mut self, ui: &mut egui::Ui, app: &str) {
        match app {
            "Terminal" => self.show_terminal(ui),
            "Files" => self.show_files(ui),
            "Calculator" => self.show_calculator(ui),
            "Settings" => self.show_settings(ui),
            "Task Manager" => self.show_taskmanager(ui),
            "Browser" => self.show_browser(ui),
            "App Store" => self.show_app_store(ui),
            _ => {
                ui.label(format!("App: {}", app));
            }
        }
    }

    fn show_terminal(&self, ui: &mut egui::Ui) {
        egui::ScrollArea::vertical().show(ui, |ui| {
            ui.style_mut().override_font_id = Some(egui::FontId::monospace(13.0));

            ui.label("                    .--.          user@vibecode");
            ui.label("                   |o_o |         ----------------");
            ui.label("                   |:_/ |         OS: VibeCode OS 1.0.0");
            ui.label("                  //   \\ \\        Kernel: 6.8.0-vibecode");
            ui.label("                 (|     | )       Shell: bash 5.2.21");
            ui.label("                /'\\_   _/`\\");
            ui.label("                \\___)=(___/");
            ui.label("");
            ui.label("vibecode@vibecode:~$ ");
        });
    }

    fn show_files(&mut self, ui: &mut egui::Ui) {
        ui.horizontal(|ui| {
            egui::Frame::dark_canvas(ui.style())
                .inner_margin(8.0)
                .show(ui, |ui| {
                    ui.heading("Places");
                    ui.separator();
                    if ui.link("Home").clicked() {
                        self.state.filesystem.cwd = "/home/vibecode".to_string();
                    }
                    if ui.link("Desktop").clicked() {
                        self.state.filesystem.cwd = "/home/vibecode/Desktop".to_string();
                    }
                    if ui.link("Documents").clicked() {
                        self.state.filesystem.cwd = "/home/vibecode/Documents".to_string();
                    }
                    if ui.link("Downloads").clicked() {
                        self.state.filesystem.cwd = "/home/vibecode/Downloads".to_string();
                    }
                });

            ui.add_space(8.0);

            egui::Frame::dark_canvas(ui.style())
                .inner_margin(8.0)
                .show(ui, |ui| {
                    ui.label(format!("📁 {}", self.state.filesystem.cwd));
                    ui.separator();

                    let cwd = &self.state.filesystem.cwd;
                    if let Some(node) = self.state.filesystem.files.get(cwd) {
                        for child_name in &node.children {
                            let full_path = format!("{}/{}", cwd, child_name);
                            if let Some(child) = self.state.filesystem.files.get(&full_path) {
                                let icon = if child.is_dir { "📁" } else { "📄" };
                                ui.label(format!("{} {}", icon, child_name));
                            }
                        }
                    }
                });
        });
    }

    fn show_calculator(&mut self, ui: &mut egui::Ui) {
        ui.vertical_centered(|ui| {
            ui.heading("Calculator");
        });
        ui.separator();

        ui.horizontal(|ui| {
            ui.label("0");
        });

        ui.horizontal(|ui| {
            let _ = ui.button("7");
            let _ = ui.button("8");
            let _ = ui.button("9");
            let _ = ui.button("/");
        });

        ui.horizontal(|ui| {
            let _ = ui.button("4");
            let _ = ui.button("5");
            let _ = ui.button("6");
            let _ = ui.button("*");
        });

        ui.horizontal(|ui| {
            let _ = ui.button("1");
            let _ = ui.button("2");
            let _ = ui.button("3");
            let _ = ui.button("-");
        });

        ui.horizontal(|ui| {
            let _ = ui.button("0");
            let _ = ui.button(".");
            let _ = ui.button("+");
        });

        if ui.button("=").clicked() {
            // Calculate
        }
    }

    fn show_settings(&self, ui: &mut egui::Ui) {
        ui.horizontal(|ui| {
            egui::Frame::dark_canvas(ui.style())
                .inner_margin(8.0)
                .show(ui, |ui| {
                    ui.heading("Settings");
                    ui.separator();
                    ui.label("System");
                    ui.label("Appearance");
                    ui.label("Users");
                    ui.label("About");
                });

            ui.add_space(8.0);

            egui::Frame::dark_canvas(ui.style())
                .inner_margin(8.0)
                .show(ui, |ui| {
                    ui.heading("System Information");
                    ui.separator();
                    ui.label("CPU: VibeCode Core i9-14900K @ 5.8GHz");
                    ui.label("Memory: 32 GB DDR5");
                    ui.label("Storage: 2 TB NVMe SSD");
                    ui.label("Kernel: 6.8.0-vibecode");
                    ui.label("OS: VibeCode OS 1.0.0");
                });
        });
    }

    fn show_taskmanager(&self, ui: &mut egui::Ui) {
        ui.heading("Task Manager");
        ui.separator();

        egui::ScrollArea::vertical().show(ui, |ui| {
            ui.label("Processes");
            ui.label("PID 1 - systemd");
            ui.label("PID 512 - systemd-journald");
            ui.label("PID 700 - vibecode-desktop");
            ui.label("PID 800 - (browser)");
        });

        ui.separator();
        ui.label("CPU: 12%");
        ui.label("Memory: 16384 MB / 32768 MB");
    }

    fn show_browser(&mut self, ui: &mut egui::Ui) {
        ui.horizontal(|ui| {
            ui.label("URL:");
            ui.text_edit_singleline(&mut self.state.browser_url);
            if ui.button("Go").clicked() {
                // Navigation would happen here
            }
        });

        ui.separator();

        egui::Frame::dark_canvas(ui.style())
            .inner_margin(16.0)
            .show(ui, |ui| {
                ui.vertical_centered(|ui| {
                    ui.heading("🌐 Web Browser");
                    ui.label("");
                    ui.label("Enter a URL above to browse the web");
                    ui.label("");
                    ui.label("Quick Links:");
                    ui.separator();
                    if ui.link("Google").clicked() {
                        self.state.browser_url = "https://google.com".to_string();
                    }
                    if ui.link("Wikipedia").clicked() {
                        self.state.browser_url = "https://wikipedia.org".to_string();
                    }
                    if ui.link("YouTube").clicked() {
                        self.state.browser_url = "https://youtube.com".to_string();
                    }
                    if ui.link("GitHub").clicked() {
                        self.state.browser_url = "https://github.com".to_string();
                    }
                });
            });
    }

    fn show_app_store(&mut self, ui: &mut egui::Ui) {
        ui.heading("📱 VibeCode App Store");
        ui.separator();

        ui.horizontal(|ui| {
            ui.label("Search:");
            ui.text_edit_singleline(&mut self.state.search_query);
        });

        ui.separator();

        egui::ScrollArea::vertical().show(ui, |ui| {
            ui.label("Featured Apps");
            ui.separator();

            let apps = vec![
                ("VS Code", "Code Editor", "⭐⭐⭐⭐⭐"),
                ("Discord", "Communication", "⭐⭐⭐⭐"),
                ("Steam", "Gaming", "⭐⭐⭐⭐"),
                ("Spotify", "Music", "⭐⭐⭐⭐⭐"),
                ("OBS Studio", "Streaming", "⭐⭐⭐⭐"),
                ("GIMP", "Image Editor", "⭐⭐⭐"),
                ("Blender", "3D Modeling", "⭐⭐⭐⭐"),
                ("VLC", "Media Player", "⭐⭐⭐⭐⭐"),
            ];

            for (name, category, rating) in apps {
                egui::Frame::dark_canvas(ui.style())
                    .inner_margin(8.0)
                    .show(ui, |ui| {
                        ui.horizontal(|ui| {
                            ui.label(name);
                            ui.label(" - ");
                            ui.label(category);
                            ui.with_layout(
                                egui::Layout::right_to_left(egui::Align::Center),
                                |ui| {
                                    ui.label(rating);
                                },
                            );
                        });
                        if ui.button(format!("Install {}", name)).clicked() {
                            // Install app
                        }
                    });
            }
        });
    }

    fn show_start_menu(&mut self, ctx: &egui::Context) {
        egui::Area::new(egui::Id::new("startmenu"))
            .order(egui::Order::Foreground)
            .constrain_to(ctx.available_rect())
            .show(ctx, |ui| {
                egui::Frame::dark_canvas(ui.style())
                    .inner_margin(8.0)
                    .show(ui, |ui| {
                        ui.heading("Applications");
                        ui.separator();

                        let apps = [
                            "Terminal",
                            "Files",
                            "Calculator",
                            "Settings",
                            "Task Manager",
                            "Browser",
                            "App Store",
                        ];
                        for app in apps {
                            if ui.button(app).clicked() {
                                self.open_app(app.to_string());
                                self.start_menu_open = false;
                            }
                        }

                        ui.separator();
                        if ui.button("Shut Down").clicked() {
                            std::process::exit(0);
                        }
                    });
            });
    }

    fn open_app(&mut self, app: String) {
        self.window_counter += 1;

        let (title, width, height) = match app.as_str() {
            "Terminal" => ("Terminal", 700.0, 460.0),
            "Files" => ("Files", 600.0, 450.0),
            "Settings" => ("Settings", 500.0, 400.0),
            "Calculator" => ("Calculator", 280.0, 380.0),
            "Task Manager" => ("Task Manager", 550.0, 400.0),
            "Browser" => ("Browser", 800.0, 600.0),
            "App Store" => ("App Store", 600.0, 500.0),
            _ => (app.as_str(), 500.0, 400.0),
        };

        let window = Window {
            id: self.window_counter,
            title: title.to_string(),
            app: app.clone(),
            width,
            height,
            minimized: false,
            maximized: false,
        };

        self.state.windows.push(window);
        self.state.focused_window = Some(self.state.windows.len() - 1);
    }
}
