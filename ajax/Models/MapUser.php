<?php
require_once 'BaseModel.php';

class MapUser extends BaseModel
{
    protected string $table = 'mod_sipmontopology_contact';

    public function __construct()
    {
        parent::__construct('centreon');
    }
}
