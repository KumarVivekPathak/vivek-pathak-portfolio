import AboutSection from "@/components/about/AboutSection";
import { resolveSkillIcons } from "@/components/about/lib/skillIcons";
import { skills } from "@/data/skills";

/**
 * Server wrapper: resolves the simple-icons logos here so only the ~20 paths we need are
 * sent to the browser, then renders the client section.
 */
const About = () => <AboutSection icons={resolveSkillIcons(skills)} />;

export default About;
